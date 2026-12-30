mod ledger;
mod totp;

use axum::{
    extract::State,
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use ledger::{LedgerEntry, LedgerState};
use serde::{Deserialize, Serialize};
use std::{
    sync::{Arc, Mutex},
    time::{SystemTime, UNIX_EPOCH},
};
use totp::{compute_totp_15s, parse_moova_pay_payload};
use uuid::Uuid;

type SharedState = Arc<Mutex<LedgerState>>;

#[derive(Deserialize)]
struct MoovaPayChargeReq {
    qr_payload: String,
    amount_cents: i64,
    reference: Option<String>,
}

#[derive(Serialize)]
struct MoovaPayChargeRes {
    ok: bool,
    tx_id: String,
    user_id: String,
    amount_cents: i64,
    balance_after_cents: i64,
}

#[derive(Deserialize)]
struct ReserveStockReq {
    tier_id: String,
    qty: i64,
}

async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({
        "service": "moova-ledger-core",
        "status": "ok",
        "engine": "rust-axum"
    }))
}

async fn charge_moova_pay(
    State(state): State<SharedState>,
    Json(req): Json<MoovaPayChargeReq>,
) -> Result<Json<MoovaPayChargeRes>, (StatusCode, Json<serde_json::Value>)> {
    if req.amount_cents <= 0 {
        return Err((
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "amount_cents inválido" })),
        ));
    }

    let parsed = parse_moova_pay_payload(&req.qr_payload).ok_or_else(|| {
        (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "Payload MOOVA-PAY inválido" })),
        )
    })?;

    let now_secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    let current_bucket = now_secs / 15;

    if current_bucket.abs_diff(parsed.bucket) > 1 {
        return Err((
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({ "ok": false, "error": "QR Code TOTP expirado" })),
        ));
    }

    let expected = compute_totp_15s(&format!("MOOVA-PAY-{}", parsed.user_id), parsed.bucket);
    if expected != parsed.code {
        return Err((
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({ "ok": false, "error": "Assinatura TOTP inválida" })),
        ));
    }

    let nonce = format!("{}:{}:{}", parsed.user_id, parsed.bucket, parsed.code);
    let mut guard = state.lock().map_err(|_| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "error": "Lock error" })),
        )
    })?;

    if guard.used_nonces.contains(&nonce) {
        return Err((
            StatusCode::CONFLICT,
            Json(serde_json::json!({ "ok": false, "error": "Replay bloqueado: QR já utilizado" })),
        ));
    }
    guard.used_nonces.insert(nonce);

    let tx_id = format!("rs_{}", Uuid::new_v4().simple());
    let debit_account = format!("user:{}:cashless", parsed.user_id);
    guard
        .record_double_entry(LedgerEntry {
            id: tx_id.clone(),
            debit_account: debit_account.clone(),
            credit_account: "platform:clearing".to_string(),
            amount_cents: req.amount_cents,
            reference: req.reference.unwrap_or_else(|| "moova_pay_qr".to_string()),
        })
        .map_err(|e| {
            (
                StatusCode::BAD_REQUEST,
                Json(serde_json::json!({ "ok": false, "error": e })),
            )
        })?;

    let balance_after_cents = *guard.balances_cents.get(&debit_account).unwrap_or(&0);

    Ok(Json(MoovaPayChargeRes {
        ok: true,
        tx_id,
        user_id: parsed.user_id,
        amount_cents: req.amount_cents,
        balance_after_cents,
    }))
}

async fn reserve_stock(
    State(state): State<SharedState>,
    Json(req): Json<ReserveStockReq>,
) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)> {
    let mut guard = state.lock().map_err(|_| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "error": "Lock error" })),
        )
    })?;
    let remaining = guard
        .reserve_stock_atomic(&req.tier_id, req.qty)
        .map_err(|e| {
            (
                StatusCode::CONFLICT,
                Json(serde_json::json!({ "ok": false, "error": e })),
            )
        })?;

    Ok(Json(serde_json::json!({
        "ok": true,
        "tier_id": req.tier_id,
        "remaining": remaining
    })))
}

#[tokio::main]
async fn main() {
    let state: SharedState = Arc::new(Mutex::new(LedgerState::default()));
    let app = Router::new()
        .route("/health", get(health))
        .route("/v1/moova-pay/charge", post(charge_moova_pay))
        .route("/v1/stock/reserve", post(reserve_stock))
        .with_state(state);

    let addr = std::net::SocketAddr::from(([0, 0, 0, 0], 8090));
    println!("moova-ledger-core listening on http://{addr}");
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
