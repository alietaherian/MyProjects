import connectToDB from "@/lib/db/connect";
import TicketModel from "@/lib/db/models/Ticket";
import CommentModel from "@/lib/db/models/Comment";
import UserModel from "@/lib/db/models/User";
import ProductModel from "@/lib/db/models/Product";
import { listPaidOrders } from "@/lib/server/orderInvoice.server";
import { ORDER_STATUSES } from "@/lib/catalog/orderInvoice";
import { jalaliParts } from "@/lib/format/articleFormat";
import { faNum } from "@/lib/format/faNumber";

const dayStart = (date) => {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
};

const sumOrders = (orders, from, to) =>
  orders
    .filter((order) => {
      const paid = new Date(order.paidAt || order.createdAt);
      return paid >= from && paid < to;
    })
    .reduce((sum, order) => sum + Number(order.paidToman || 0), 0);

export async function getAdminDashboard() {
  await connectToDB();

  const [users, products, pendingComments, openTickets, orders] = await Promise.all([
    UserModel.countDocuments(),
    ProductModel.find({}).select("name stock").lean(),
    CommentModel.countDocuments({ isAccept: false }),
    TicketModel.countDocuments({ isAnswer: false, hasAnswer: false }),
    listPaidOrders(),
  ]);

  const revenue = orders.reduce((sum, order) => sum + Number(order.paidToman || 0), 0);
  const lowStock = products
    .filter((product) => Number(product.stock) <= 5)
    .sort((a, b) => Number(a.stock) - Number(b.stock));

  const salesWeek = Array.from({ length: 7 }, (_, index) => {
    const start = dayStart(new Date());
    start.setDate(start.getDate() - (6 - index));
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const parts = jalaliParts(start);
    return {
      date: `${faNum(parts.day)} ${parts.month}`,
      sale: sumOrders(orders, start, end),
    };
  });

  const growthMonths = Array.from({ length: 6 }, (_, index) => {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - (5 - index));
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    const prevStart = new Date(start);
    prevStart.setFullYear(prevStart.getFullYear() - 1);
    const prevEnd = new Date(end);
    prevEnd.setFullYear(prevEnd.getFullYear() - 1);
    return {
      name: jalaliParts(start).month,
      current: sumOrders(orders, start, end),
      prev: sumOrders(orders, prevStart, prevEnd),
    };
  });

  const statusBars = ORDER_STATUSES.map((status) => ({
    name: status.label,
    count: orders.filter((order) => order.orderStatus === status.id).length,
  }));

  const sold = {};
  orders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const key = String(item.productId || item.name);
      if (!sold[key]) {
        sold[key] = { name: item.name || "محصول", count: 0, revenue: 0 };
      }
      sold[key].count += Number(item.count || 0);
      sold[key].revenue += Number(item.price || 0) * Number(item.count || 0);
    });
  });

  const topProducts = Object.values(sold)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentOrders = orders.slice(0, 6).map((order) => ({
    id: order.id,
    code: order.orderCode,
    name: order.customer?.name || "مشتری",
    amount: order.paidToman,
    status: order.orderStatus,
    paidAt: order.paidAt,
  }));

  return {
    kpis: {
      revenue,
      orders: orders.length,
      users,
      products: products.length,
      requested: orders.filter((order) => order.orderStatus === "requested").length,
      pendingComments,
      openTickets,
      lowStock: lowStock.length,
    },
    salesWeek,
    growthMonths,
    statusBars,
    topProducts,
    recentOrders,
    lowStockItems: lowStock.slice(0, 6).map((product) => ({
      name: product.name,
      stock: Number(product.stock) || 0,
    })),
  };
}
