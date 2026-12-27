import { getPaidInvoice } from "@/lib/server/orderInvoice.server";

export async function GET(req) {
  try {
    const authority = new URL(req.url).searchParams.get("authority");
    const invoice = await getPaidInvoice(authority);
    if (!invoice) {
      return Response.json({ message: "فاکتور یافت نشد" }, { status: 404 });
    }
    return Response.json(invoice);
  } catch (err) {
    console.error("Get invoice error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
