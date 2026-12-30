# moova-ledger-core (Rust)

Microserviço opcional de **alta vazão e segurança de memória** para o núcleo transacional do ecossistema MOOVA:

- **Ledger de dupla entrada** em centavos inteiros (`i64`) — zero erro de ponto flutuante.
- **Validação TOTP 15s + Anti-Replay** (`POST /v1/moova-pay/charge`).
- **Reserva atômica de estoque** (`POST /v1/stock/reserve`).

## Como rodar

```bash
cd services/moova-ledger-core
cargo run --release
```

Endpoints disponíveis em `http://localhost:8090`:
- `GET /health`
- `POST /v1/moova-pay/charge`
- `POST /v1/stock/reserve`
