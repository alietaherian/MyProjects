import connectToDB from "@/lib/db/connect";
import CheckoutModel from "@/lib/db/models/Checkout";
import { authUser } from "@/lib/auth/auth-server";
import { createPayment } from "@/lib/payments/zarinpal";

export async function POST(req) {
    try {
        await connectToDB();
        const user = await authUser();

        if (!user) {
            return Response.json(
                { message: "لطفاً وارد حساب کاربری خود شوید" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { amountInRial, mobile, description } = body;

        if (!amountInRial || typeof amountInRial !== "number" || amountInRial <= 0) {
            return Response.json(
                { message: "مبلغ پرداختی نامعتبر است" },
                { status: 400 }
            );
        }

        const paymentResult = await createPayment({
            amountInRial,
            mobile: mobile || "",
            description: description || "پرداخت سفارش",
        });

        if (!paymentResult.success) {
            return Response.json(
                { message: paymentResult.message },
                { status: 400 }
            );
        }

        await CheckoutModel.create({
            user: user._id,
            totalPrice: amountInRial,
            authority: paymentResult.authority,
            status: "pending",
        });

        return Response.json(
            {
                success: true,
                paymentUrl: paymentResult.paymentUrl,
                authority: paymentResult.authority,
            },
            { status: 200 }
        );
    } catch (err) {
        console.error("Checkout request error:", err);
        return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
    }
}

export async function GET(req) {
    try {
        await connectToDB();
        const user = await authUser();

        if (!user) {
            return Response.json({ message: "لطفاً وارد شوید" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const authority = searchParams.get("authority");

        if (!authority) {
            return Response.json({ message: "authority الزامی است" }, { status: 400 });
        }

        const checkout = await CheckoutModel.findOne({
            authority,
            user: user._id,
        });

        if (!checkout) {
            return Response.json({ message: "تراکنش یافت نشد" }, { status: 404 });
        }

        return Response.json(checkout);
    } catch (err) {
        console.error("Get checkout error:", err);
        return Response.json({ message: "خطای سرور" }, { status: 500 });
    }
}