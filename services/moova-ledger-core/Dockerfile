# Multi-stage Dockerfile para compilar e executar o núcleo financeiro MOOVA em Rust
FROM rust:1.85-slim-bookworm AS builder

WORKDIR /app
COPY Cargo.toml Cargo.lock* ./
COPY src ./src

RUN cargo build --release

FROM debian:bookworm-slim AS runner
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/target/release/moova-ledger-core /usr/local/bin/moova-ledger-core

EXPOSE 8090
CMD ["moova-ledger-core"]
