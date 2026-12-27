import { jalaliParts } from "@/lib/format/articleFormat";
import { toFaDigits } from "@/lib/format/faNumber";

export const SHIPPING_TOMAN = 30000;

export const ORDER_STATUSES = [
  { id: "requested", label: "ثبت سفارش", tone: "requested" },
  { id: "reviewing", label: "در حال بررسی", tone: "reviewing" },
  { id: "approved", label: "تایید شده", tone: "approved" },
  { id: "preparing", label: "آماده‌سازی", tone: "preparing" },
  { id: "shipped", label: "ارسال شده", tone: "shipped" },
];

export const ORDER_STATUS_IDS = ORDER_STATUSES.map((item) => item.id);

export const getOrderStatus = (id) =>
  ORDER_STATUSES.find((item) => item.id === id) || ORDER_STATUSES[0];

export const PAYMENT_STATUSES = {
  pending: "ناتمام",
  paid: "پرداخت‌شده",
  failed: "ناموفق",
  cancelled: "منصرف‌شده",
};

export const INCOMPLETE_PAYMENT_STATUSES = ["pending", "failed", "cancelled"];

const toEnDigits = (value) =>
  String(value ?? "").replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit));

export const normalizePhone = (value) => toEnDigits(value).replace(/\D/g, "");

export const validateBuyer = (buyer = {}) => {
  const errors = {};
  const name = String(buyer.name || "").trim();
  const phone = normalizePhone(buyer.phone);
  const state = String(buyer.state || "").trim();
  const city = String(buyer.city || "").trim();
  const postalCode = toEnDigits(buyer.postalCode).replace(/\D/g, "");
  const address = String(buyer.address || "").trim();

  if (name.length < 2) errors.name = "نام و نام خانوادگی را وارد کنید";
  if (!/^09\d{9}$/.test(phone)) errors.phone = "شماره موبایل معتبر وارد کنید";
  if (!state) errors.state = "استان را انتخاب کنید";
  if (!city) errors.city = "شهر را انتخاب کنید";
  if (postalCode.length !== 10) errors.postalCode = "کد پستی ۱۰ رقمی را وارد کنید";
  if (address.length < 8) errors.address = "آدرس کامل را وارد کنید";

  return {
    errors,
    buyer: {
      name,
      phone,
      email: String(buyer.email || "").trim(),
      state,
      city,
      postalCode,
      address,
    },
  };
};

const isObjectId = (value) =>
  typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);

export const toCheckoutItems = (cart = []) =>
  cart
    .filter((item) => item && isObjectId(String(item.id)) && Number(item.count) > 0)
    .map((item) => ({
      productId: String(item.id),
      count: Number(item.count) || 1,
      name: item.name || "محصول",
      price: Number(item.price) || 0,
      img: item.image || item.img || "",
    }));

export const buildCheckoutBody = (
  cart,
  { mobile = "", description = "خرید از فروشگاه قهوه", productTotal, customer } = {}
) => {
  const items = toCheckoutItems(cart);
  const subtotal =
    typeof productTotal === "number"
      ? productTotal
      : items.reduce((sum, item) => sum + item.price * item.count, 0);
  const shipping = items.length ? SHIPPING_TOMAN : 0;
  return {
    amountInRial: Math.round((subtotal + shipping) * 10),
    mobile: mobile || customer?.phone || "",
    description,
    items,
    shipping,
    customer,
  };
};

export const formatJalaliDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const { day, month, year } = jalaliParts(date);
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${toFaDigits(time)} — ${toFaDigits(day)} ${month} ${toFaDigits(year)}`;
};

export const buildOrderCode = (refID, paidAt = new Date()) => {
  const { year } = jalaliParts(paidAt);
  const tail = String(refID || Date.now()).replace(/\D/g, "").slice(-6) || "000000";
  return `GC-${year}-${tail}`;
};

export const serializeInvoice = (doc) => {
  const item = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const items = (item.items || []).map((row) => {
    const product = row.productId && typeof row.productId === "object" ? row.productId : null;
    return {
      productId: product?._id || row.productId,
      name: row.name || product?.name || "محصول",
      price: row.price ?? product?.price ?? 0,
      img: row.img || product?.img || "",
      count: row.count,
    };
  });
  const subtotal = items.reduce((sum, row) => sum + Number(row.price || 0) * Number(row.count || 0), 0);
  const shipping = Number(item.shipping || 0);
  const paidToman = Math.round(Number(item.totalPrice || 0) / 10);
  const user = item.user && typeof item.user === "object" ? item.user : null;
  const snapshot = item.customer || {};

  return {
    id: item._id ? String(item._id) : undefined,
    authority: item.authority,
    refID: item.refID || "",
    orderCode: item.orderCode || (item.refID ? buildOrderCode(item.refID, item.paidAt) : ""),
    status: item.status,
    orderStatus: ORDER_STATUS_IDS.includes(item.orderStatus)
      ? item.orderStatus
      : "requested",
    paidAt: item.paidAt || item.updatedAt,
    createdAt: item.createdAt,
    shipping,
    items,
    subtotal,
    paidToman,
    customer: {
      name: snapshot.name || user?.name || "",
      phone: String(snapshot.phone || user?.phone || ""),
      email: snapshot.email || "",
      state: snapshot.state || "",
      city: snapshot.city || "",
      postalCode: snapshot.postalCode || "",
      address: snapshot.address || "",
    },
  };
};
