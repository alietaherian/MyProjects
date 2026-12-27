import connectToDB from "@/lib/db/connect";
import CheckoutModel from "@/lib/db/models/Checkout";
import ProductModel from "@/lib/db/models/Product";
import UserModel from "@/lib/db/models/User";
import { verifyPayment } from "@/lib/payments/zarinpal";
import { buildOrderCode } from "@/lib/catalog/orderInvoice";
import { loadInvoiceByAuthority } from "@/lib/server/orderInvoice.server";

void UserModel;

export async function POST(req) {
  try {
    await connectToDB();

    const body = await req.json();
    const { authority } = body;

    if (!authority) {
      return Response.json({ message: "شناسه authority الزامی است" }, { status: 400 });
    }

    const checkout = await CheckoutModel.findOne({ authority });

    if (!checkout) {
      return Response.json({ message: "تراکنش یافت نشد" }, { status: 404 });
    }

    if (checkout.status === "paid") {
      return Response.json({
        status: "paid",
        refID: checkout.refID,
        invoice: await loadInvoiceByAuthority(authority),
      });
    }

    const verifyResult = await verifyPayment({
      amountInRial: checkout.totalPrice,
      authority,
    });

    if (!verifyResult.success) {
      await CheckoutModel.findOneAndUpdate(
        { authority },
        { $set: { status: "failed" } }
      );
      return Response.json(
        { message: verifyResult.message || "پرداخت ناموفق" },
        { status: 400 }
      );
    }

    const paidAt = new Date();
    const refID = String(verifyResult.refID);

    await CheckoutModel.findOneAndUpdate(
      { authority },
      {
        $set: {
          status: "paid",
          refID,
          paidAt,
          orderCode: checkout.orderCode || buildOrderCode(refID, paidAt),
          orderStatus: checkout.orderStatus || "requested",
        },
      }
    );

    try {
      for (const item of checkout.items || []) {
        if (!item.productId) continue;
        await ProductModel.findByIdAndUpdate(item.productId, {
          $inc: { stock: -Math.abs(item.count || 0) },
        });
      }
    } catch (err) {
      console.error("Stock update error:", err);
    }

    return Response.json({
      status: "paid",
      refID,
      invoice: await loadInvoiceByAuthority(authority),
    });
  } catch (err) {
    console.error("Verify callback error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
