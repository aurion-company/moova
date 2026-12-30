/// Validador TOTP 15s determinístico compatível com `WalletClient.tsx` e `/api/moova-pay/charge`.
/// Em produção, substituir o hash FNV-1a por HMAC-SHA256 com segredo rotativo no HSM/Vault.
pub fn compute_totp_15s(secret: &str, bucket: u64) -> String {
    let mut hash: u32 = 2_166_136_261;
    let input = format!("{secret}:{bucket}");
    for b in input.bytes() {
        hash ^= b as u32;
        hash = hash.wrapping_mul(16_777_619);
    }
    let code = (hash as i32).unsigned_abs() % 1_000_000;
    format!("{code:06}")
}

#[derive(Debug, Clone)]
pub struct ParsedMoovaPay {
    pub user_id: String,
    pub code: String,
    pub bucket: u64,
}

pub fn parse_moova_pay_payload(raw: &str) -> Option<ParsedMoovaPay> {
    let parts: Vec<&str> = raw.trim().split(':').collect();
    if parts.len() != 4 || parts[0] != "MOOVA-PAY" {
        return None;
    }
    let code = parts[2];
    if code.len() != 6 || !code.bytes().all(|b| b.is_ascii_digit()) {
        return None;
    }
    let bucket = parts[3].parse::<u64>().ok()?;
    Some(ParsedMoovaPay {
        user_id: parts[1].to_string(),
        code: code.to_string(),
        bucket,
    })
}
