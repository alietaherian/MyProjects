import connectToDB from "@/lib/db/connect";
import CheckoutModel from "@/lib/db/models/Checkout";
import { authUser } from "@/lib/auth/auth-server";
import { createPayment } from "@/lib/payments/zarinpal";
import { validateBuyer } from "@/lib/catalog/orderInvoice";

export async function POST(req) {
    try {
        await connectToDB();

        const user = await authUser();

        const body = await req.json();
        const { amountInRial, mobile, description, items, shipping = 0, customer } = body;

        if (!amountInRial || amountInRial <= 0) {
            return Response.json({ message: "مبلغ پرداختی نامعتبر است" }, { status: 400 });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return Response.json({ message: "سبد خرید خالی است" }, { status: 400 });
        }
        for (const item of items) {
            if (!item.productId || !item.count || item.count <= 0) {
                return Response.json({ message: "آیتم سبد خرید نامعتبر است" }, { status: 400 });
            }
        }

        const { errors, buyer } = validateBuyer({
            name: customer?.name || user?.name,
            phone: customer?.phone || mobile || user?.phone,
            email: customer?.email || "",
            state: customer?.state,
            city: customer?.city,
            postalCode: customer?.postalCode,
            address: customer?.address,
        });
        if (Object.keys(errors).length) {
            return Response.json(
                { message: Object.values(errors)[0], errors },
                { status: 400 }
            );
        }

        const paymentResult = await createPayment({
            amountInRial,
            mobile: buyer.phone,
            description: description || "پرداخت سفارش",
        });

        if (!paymentResult.success) {
            return Response.json({ message: paymentResult.message }, { status: 400 });
        }

        await CheckoutModel.create({
            user: user ? user._id : null,
            totalPrice: amountInRial,
            authority: paymentResult.authority,
            status: "pending",
            shipping: Number(shipping) || 0,
            items,
            customer: buyer,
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