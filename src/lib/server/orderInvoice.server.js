import connectToDB from "@/lib/db/connect";
import CheckoutModel from "@/lib/db/models/Checkout";
import UserModel from "@/lib/db/models/User";
import ProductModel from "@/lib/db/models/Product";
import { ORDER_STATUSES, normalizePhone, serializeInvoice } from "@/lib/catalog/orderInvoice";

const userOrderFilter = (userId, phone) => {
  if (!userId) return {};
  const phones = [...new Set([phone, normalizePhone(phone)].filter(Boolean))];
  if (!phones.length) return { user: userId };
  return {
    $or: [{ user: userId }, { "customer.phone": { $in: phones } }],
  };
};

const paidQuery = { status: "paid" };

const populateOrder = (query) =>
  query
    .populate("user", "name phone")
    .populate("items.productId", "name price img");

const toInvoice = (doc) => (doc ? serializeInvoice(doc) : null);

void UserModel;
void ProductModel;

export const loadInvoiceByAuthority = async (authority) => {
  if (!authority) return null;
  try {
    const checkout = await CheckoutModel.findOne({ authority })
      .populate("user", "name phone")
      .populate("items.productId", "name price img")
      .lean();
    return checkout ? serializeInvoice(checkout) : null;
  } catch (err) {
    console.error("Invoice populate error:", err);
    const checkout = await CheckoutModel.findOne({ authority }).lean();
    return checkout ? serializeInvoice(checkout) : null;
  }
};

export const getPaidInvoice = async (authority) => {
  if (!authority) return null;
  await connectToDB();
  const invoice = await loadInvoiceByAuthority(authority);
  if (!invoice || invoice.status !== "paid") return null;
  return invoice;
};

export const listPaidOrders = async ({ userId, phone } = {}) => {
  await connectToDB();
  await CheckoutModel.updateMany(
    {
      status: "paid",
      $or: [{ orderStatus: { $exists: false } }, { orderStatus: null }, { orderStatus: "" }],
    },
    { $set: { orderStatus: "requested" } }
  );
  const filter = { ...paidQuery, ...userOrderFilter(userId, phone) };
  const docs = await populateOrder(
    CheckoutModel.find(filter).sort({ paidAt: -1, createdAt: -1 })
  ).lean();
  return docs.map(serializeInvoice);
};

export const listIncompleteOrders = async ({ userId, phone } = {}) => {
  await connectToDB();
  if (!userId && !phone) return [];
  const docs = await populateOrder(
    CheckoutModel.find({
      status: { $in: ["pending", "failed", "cancelled"] },
      ...userOrderFilter(userId, phone),
    }).sort({ createdAt: -1 })
  ).lean();
  return docs.map(serializeInvoice);
};

export const getOrderStats = async () => {
  const orders = await listPaidOrders();
  const stats = { total: orders.length };
  ORDER_STATUSES.forEach((item) => {
    stats[item.id] = orders.filter((order) => order.orderStatus === item.id).length;
  });
  return stats;
};

export const findPaidOrderByCode = async (code) => {
  const raw = String(code || "").trim();
  if (!raw) return null;
  await connectToDB();
  const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let doc = null;
  try {
    doc = await populateOrder(
      CheckoutModel.findOne({
        ...paidQuery,
        $or: [
          { orderCode: { $regex: `^${escaped}$`, $options: "i" } },
          { refID: raw },
        ],
      })
    ).lean();
  } catch (err) {
    console.error("findPaidOrderByCode:", err);
    doc = await CheckoutModel.findOne({
      ...paidQuery,
      $or: [
        { orderCode: { $regex: `^${escaped}$`, $options: "i" } },
        { refID: raw },
      ],
    }).lean();
  }
  return toInvoice(doc);
};
