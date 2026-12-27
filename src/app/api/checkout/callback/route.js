import connectToDB from "@/lib/db/connect";
import CheckoutModel from "@/lib/db/models/Checkout";
import ProductModel from "@/lib/db/models/Product"; // ← اضافه شده
import { verifyPayment } from "@/lib/payments/zarinpal";

export async function GET(req) {
    try {
        await connectToDB();

        const { searchParams } = new URL(req.url);
        const authority = searchParams.get("Authority");
        const status = searchParams.get("Status");

        if (!authority) {
            return Response.json({ message: "اطلاعات پرداخت ناقص است" }, { status: 400 });
        }

        const checkout = await CheckoutModel.findOne({ authority });

        if (!checkout) {
            return Response.json({ message: "تراکنش یافت نشد" }, { status: 404 });
        }

        if (checkout.status === "paid") {
            return Response.json({ status: "paid", refID: checkout.refID });
        }

        if (status !== "OK") {
            await CheckoutModel.findOneAndUpdate(
                { authority },
                { $set: { status: "cancelled" } }
            );
            return Response.json({ message: "پرداخت توسط کاربر لغو شد" }, { status: 400 });
        }

        const verifyResult = await verifyPayment({
            amountInRial: checkout.totalPrice,
            authority,
        });

        if (verifyResult.success) {
            // کاهش موجودی محصولات
            try {
                for (const item of checkout.items) {
                    const product = await ProductModel.findById(item.productId);
                    if (!product) {
                        console.warn(`محصول ${item.productId} یافت نشد`);
                        continue;
                    }
                    if (product.stock < item.count) {
                        // اگر موجودی کافی نیست، سفارش را failed می‌کنیم
                        await CheckoutModel.findOneAndUpdate(
                            { authority },
                            { $set: { status: "failed" } }
                        );
                        return Response.json({ message: `موجودی ${product.name} کافی نیست` }, { status: 400 });
                    }
                    await ProductModel.findByIdAndUpdate(
                        item.productId,
                        { $inc: { stock: -item.count } }
                    );
                }
            } catch (err) {
                console.error("Error updating stock:", err);
                return Response.json({ message: "خطا در به‌روزرسانی موجودی" }, { status: 500 });
            }

            await CheckoutModel.findOneAndUpdate(
                { authority },
                {
                    $set: {
                        status: "paid",
                        refID: String(verifyResult.refID),
                        paidAt: new Date(),
                    },
                }
            );
            return Response.json({ status: "paid", refID: verifyResult.refID });
        } else {
            await CheckoutModel.findOneAndUpdate(
                { authority },
                { $set: { status: "failed" } }
            );
            return Response.json({ message: verifyResult.message || "پرداخت ناموفق" }, { status: 400 });
        }
    } catch (err) {
        console.error("Callback error:", err);
        return Response.json({ message: "خطای سرور" }, { status: 500 });
    }
}