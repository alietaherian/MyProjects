import { cookies } from "next/headers";
import UserModel from "@/lib/db/models/User";
import connectToDB from "@/lib/db/connect";
import { verifyAccessToken } from "./auth";
import { cache } from "react";

export const authUser = cache(async () => {
    await connectToDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("token");
    let user = null;

    if (token) {
        const tokenPayload = verifyAccessToken(token.value);
        if (tokenPayload?.email) {
            user = await UserModel.findOne(
                { email: tokenPayload.email },
                "-password -refreshToken -__v"
            );
        }
    }

    return user;
});

export const authAdmin = cache(async () => {
    await connectToDB();
    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    if (!token) return null;

    const tokenPayload = verifyAccessToken(token.value);
    if (!tokenPayload?.email) return null;

    const user = await UserModel.findOne(
        { email: tokenPayload.email },
        "-password -refreshToken -__v"
    );

    if (user && user.role === "ADMIN") {
        return user;
    }

    return null;
});