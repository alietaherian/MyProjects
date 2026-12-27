export const NEW_PRODUCT_DAYS = 18;

export const getProductCreatedAt = (id) => {
  const raw = String(id || "");
  if (raw.length < 8) return null;
  const ts = parseInt(raw.slice(0, 8), 16);
  if (Number.isNaN(ts)) return null;
  return new Date(ts * 1000);
};

export const isNewProduct = (id, days = NEW_PRODUCT_DAYS) => {
  const created = getProductCreatedAt(id);
  if (!created) return false;
  return Date.now() - created.getTime() < days * 24 * 60 * 60 * 1000;
};

export const getOffer = (price, discount) => {
  const list = Number(price) || 0;
  const off = Math.min(100, Math.max(0, Number(discount) || 0));
  const final = off > 0 ? Math.round((list * (100 - off)) / 100) : list;
  return {
    list,
    off,
    final,
    hasDiscount: off > 0 && final < list,
  };
};

export const parseDiscount = (value) => {
  if (value === null || value === undefined || value === "") return 0;
  const num = Number(value);
  if (Number.isNaN(num) || num < 0 || num > 100) return null;
  return num;
};
