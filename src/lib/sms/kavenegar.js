const API_KEY = process.env.KAVEHNEGAR_API_KEY;   // ← در .env.local ذخیره شود
const BASE_URL = "https://api.kavenegar.com/v1";

export async function sendPatternSMS(phone, code, template = "Verify") {
    const url = `${BASE_URL}/${API_KEY}/verify/lookup.json`;
    const body = new URLSearchParams({
        receptor: phone,
        token: code,
        template,
    });

    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
    });

    if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.return?.message || "Kavenegar error");
    }

    return res.json();
}