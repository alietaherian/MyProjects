import { redirect } from "next/navigation";
import { authUser } from "./auth-server";

export async function requireUser(returnUrl = "/") {
    const user = await authUser();

    if (!user) {
        const query = returnUrl !== "/" ? `?redirect=${encodeURIComponent(returnUrl)}` : "";
        redirect(`/login-register${query}`);
    }

    return user;
}