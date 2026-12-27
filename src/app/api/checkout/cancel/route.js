import connectToDB from "@/lib/db/connect";
import CheckoutModel from "@/lib/db/models/Checkout";

export async function POST(req) {
  try {
    await connectToDB();
    const { authority } = await req.json();
    if (!authority) {
      return Response.json({ message: "شناسه پرداخت الزامی است" }, { status: 400 });
    }

    const checkout = await CheckoutModel.findOne({ authority });
    if (!checkout) {
      return Response.json({ message: "تراکنش یافت نشد" }, { status: 404 });
    }
    if (checkout.status === "paid") {
      return Response.json({ message: "این سفارش پرداخت شده است" }, { status: 400 });
    }

    checkout.status = "cancelled";
    await checkout.save();
    return Response.json({ message: "سفارش لغو شد" });
  } catch (err) {
    console.error("Cancel checkout error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
