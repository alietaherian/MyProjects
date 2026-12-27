import { findPaidOrderByCode } from "@/lib/server/orderInvoice.server";

export async function GET(req) {
  try {
    const code = new URL(req.url).searchParams.get("code");
    const order = await findPaidOrderByCode(code);
    if (!order) {
      return Response.json({ message: "سفارشی با این کد پیدا نشد" }, { status: 404 });
    }
    return Response.json({ order });
  } catch (err) {
    console.error("Track order error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
