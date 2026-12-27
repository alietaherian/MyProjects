export async function fetchWithToken(url, options = {}) {
    let res = await fetch(url, options);

    if (res.status === 401) {
        const refreshRes = await fetch("/api/auth/refresh", {
            method: "POST",
        });

        if (refreshRes.ok) {
            res = await fetch(url, options);
        } else {
            if (typeof window !== "undefined") {
                window.location.href = "/login-register";
            }
            throw new Error("Unauthorized");
        }
    }

    return res;
}