const KEY = "compare-list";
export const COMPARE_MAX = 4;

export function getCompareList() {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item) => item?.id)
      .slice(0, COMPARE_MAX)
      .map((item) => ({
        id: String(item.id),
        name: item.name || "محصول",
        img: item.img || "",
        price: Number(item.price) || 0,
      }));
  } catch {
    return [];
  }
}

function emit(list) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("compare-updated", {
      detail: { items: list, count: list.length },
    })
  );
}

export function isInCompare(id) {
  return getCompareList().some((item) => item.id === String(id));
}

export function addToCompare(item) {
  const list = getCompareList();
  const id = String(item?.id || "");
  if (!id) return { ok: false, list };
  if (list.some((row) => row.id === id)) {
    return { ok: true, already: true, list };
  }
  if (list.length >= COMPARE_MAX) {
    return { ok: false, full: true, list };
  }
  const next = [
    ...list,
    {
      id,
      name: item.name || "محصول",
      img: item.img || "",
      price: Number(item.price) || 0,
    },
  ];
  localStorage.setItem(KEY, JSON.stringify(next));
  emit(next);
  return { ok: true, list: next };
}

export function removeFromCompare(id) {
  const next = getCompareList().filter((item) => item.id !== String(id));
  localStorage.setItem(KEY, JSON.stringify(next));
  emit(next);
  return next;
}

export function clearCompare() {
  localStorage.setItem(KEY, "[]");
  emit([]);
}
