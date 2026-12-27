import connectToDB from "@/lib/db/connect";
import CheckoutModel from "@/lib/db/models/Checkout";
import { authAdmin, authUser } from "@/lib/auth/auth-server";
import { INCOMPLETE_PAYMENT_STATUSES, ORDER_STATUS_IDS } from "@/lib/catalog/orderInvoice";
import { listPaidOrders, loadInvoiceByAuthority } from "@/lib/server/orderInvoice.server";

export async function GET() {
  try {
    const admin = await authAdmin();
    if (admin) {
      const orders = await listPaidOrders();
      return Response.json({ orders });
    }

    const user = await authUser();
    if (!user) {
      return Response.json({ message: "لطفاً وارد شوید" }, { status: 401 });
    }

    const orders = await listPaidOrders({ userId: user._id, phone: user.phone });
    return Response.json({ orders });
  } catch (err) {
    console.error("List orders error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const admin = await authAdmin();
    if (!admin) {
      return Response.json({ message: "شما دسترسی به این عملیات ندارید" }, { status: 403 });
    }

    const body = await req.json();
    const { id, orderStatus } = body;
    if (!id || !ORDER_STATUS_IDS.includes(orderStatus)) {
      return Response.json({ message: "وضعیت سفارش نامعتبر است" }, { status: 400 });
    }

    await connectToDB();
    const updated = await CheckoutModel.findOneAndUpdate(
      { _id: id, status: "paid" },
      { $set: { orderStatus } },
      { strict: false }
    );
    if (!updated) {
      return Response.json({ message: "سفارش یافت نشد" }, { status: 404 });
    }

    const invoice = await loadInvoiceByAuthority(updated.authority);
    return Response.json({ message: "وضعیت سفارش به‌روز شد", order: invoice });
  } catch (err) {
    console.error("Update order status error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const user = await authUser();
    if (!user) {
      return Response.json({ message: "لطفاً وارد شوید" }, { status: 401 });
    }

    const id = new URL(req.url).searchParams.get("id");
    if (!id) {
      return Response.json({ message: "شناسه سفارش الزامی است" }, { status: 400 });
    }

    await connectToDB();
    const order = await CheckoutModel.findOne({ _id: id, user: user._id });
    if (!order) {
      return Response.json({ message: "سفارش یافت نشد" }, { status: 404 });
    }
    if (!INCOMPLETE_PAYMENT_STATUSES.includes(order.status)) {
      return Response.json(
        { message: "سفارش پرداخت‌شده را نمی‌توان حذف کرد" },
        { status: 400 }
      );
    }

    await CheckoutModel.findByIdAndDelete(id);
    return Response.json({ message: "سفارش حذف شد" });
  } catch (err) {
    console.error("Delete incomplete order error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
