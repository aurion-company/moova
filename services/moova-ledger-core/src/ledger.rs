use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LedgerEntry {
    pub id: String,
    pub debit_account: String,
    pub credit_account: String,
    /// Sempre em centavos inteiros (`i64`) — zero erro de ponto flutuante.
    pub amount_cents: i64,
    pub reference: String,
}

#[derive(Default)]
pub struct LedgerState {
    pub balances_cents: HashMap<String, i64>,
    pub entries: Vec<LedgerEntry>,
    pub used_nonces: HashSet<String>,
    pub tier_remaining: HashMap<String, i64>,
}

impl LedgerState {
    pub fn record_double_entry(&mut self, entry: LedgerEntry) -> Result<(), &'static str> {
        if entry.amount_cents <= 0 {
            return Err("amount_cents deve ser maior que zero");
        }
        *self.balances_cents.entry(entry.debit_account.clone()).or_insert(0) -= entry.amount_cents;
        *self.balances_cents.entry(entry.credit_account.clone()).or_insert(0) += entry.amount_cents;
        self.entries.push(entry);
        Ok(())
    }

    pub fn reserve_stock_atomic(&mut self, tier_id: &str, qty: i64) -> Result<i64, &'static str> {
        if qty <= 0 {
            return Err("Quantidade inválida");
        }
        let remaining = self.tier_remaining.entry(tier_id.to_string()).or_insert(500);
        if *remaining < qty {
            return Err("Estoque insuficiente para este lote");
        }
        *remaining -= qty;
        Ok(*remaining)
    }
}
