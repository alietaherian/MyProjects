import connectToDB from "@/lib/db/connect";
import BanModel from "@/lib/db/models/Ban";
import { authAdmin } from "@/lib/auth/auth-server";
import { validateEmail, validatePhone } from "@/lib/auth/auth";

export async function POST(req) {
    try {
        await connectToDB();

        const admin = await authAdmin();
        if (!admin) {
            return Response.json(
                { message: "شما دسترسی به این عملیات ندارید" },
                { status: 403 }
            );
        }

        const body = await req.json();
        const { email, phone } = body;

        if ((!email || !email.trim()) && (!phone || !phone.trim())) {
            return Response.json(
                { message: "حداقل ایمیل یا شماره تماس را وارد کنید" },
                { status: 400 }
            );
        }

        if (email && !validateEmail(email)) {
            return Response.json({ message: "ایمیل معتبر نیست" }, { status: 400 });
        }

        if (phone && !validatePhone(phone)) {
            return Response.json({ message: "شماره تماس معتبر نیست" }, { status: 400 });
        }

        await BanModel.create({
            email: email?.trim() || "",
            phone: phone?.trim() || "",
        });

        return Response.json(
            { message: "کاربر با موفقیت بن شد" },
            { status: 201 }
        );
    } catch (err) {
        console.error("Ban user error:", err);
        return Response.json(
            { message: "خطای داخلی سرور" },
            { status: 500 }
        );
    }
}