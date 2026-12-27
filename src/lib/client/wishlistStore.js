let snapshot = { count: 0, ids: [] };
let inflight = null;
let seq = 0;

export function getWishlistSnapshot() {
  return snapshot;
}

export function resetWishlist() {
  seq += 1;
  inflight = null;
  snapshot = { count: 0, ids: [] };
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("wishlist-updated", { detail: snapshot }));
  }
}

export async function loadWishlist() {
  if (typeof window === "undefined") return snapshot;
  if (inflight) return inflight;

  const my = ++seq;
  inflight = fetch("/api/wishlist", { credentials: "include" })
    .then((res) => (res.ok ? res.json() : { count: 0, ids: [] }))
    .then((data) => {
      if (my !== seq) return snapshot;
      snapshot = {
        count: Number(data.count) || 0,
        ids: (data.ids || []).map(String),
      };
      window.dispatchEvent(
        new CustomEvent("wishlist-updated", { detail: snapshot })
      );
      return snapshot;
    })
    .catch(() => {
      if (my !== seq) return snapshot;
      snapshot = { count: 0, ids: [] };
      return snapshot;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}
