export const ANNOUNCE_TONES = [
  { id: "forest", label: "سبز فروشگاه", bg: "#114639" },
  { id: "wine", label: "زرشکی", bg: "#711d1c" },
];

export const DEFAULT_HOME_SETTINGS = {
  amazingActive: false,
  amazingEndsAt: null,
  showLatest: true,
  showAmazing: true,
  showSales: true,
  showPopular: true,
  showBrands: true,
  announceActive: true,
  announceText: "هر بار که خرید می‌کنی، بخشی از لذت برات می‌مونه!",
  announceHighlight: "جشنواره رست تازه",
  announceHref: "/category",
  announceTone: "forest",
  announceTimerActive: false,
  announceEndsAt: null,
  announceHideWhenExpired: true,
};

export const normalizeHomeSettings = (doc) => {
  const tone = ANNOUNCE_TONES.some((item) => item.id === doc?.announceTone)
    ? doc.announceTone
    : DEFAULT_HOME_SETTINGS.announceTone;

  return {
    amazingActive: !!doc?.amazingActive,
    amazingEndsAt: doc?.amazingEndsAt || null,
    showLatest: doc?.showLatest !== false,
    showAmazing: doc?.showAmazing !== false,
    showSales: doc?.showSales !== false,
    showPopular: doc?.showPopular !== false,
    showBrands: doc?.showBrands !== false,
    announceActive: doc?.announceActive !== false,
    announceText: String(doc?.announceText || DEFAULT_HOME_SETTINGS.announceText).trim(),
    announceHighlight: String(
      doc?.announceHighlight || DEFAULT_HOME_SETTINGS.announceHighlight
    ).trim(),
    announceHref: String(doc?.announceHref || DEFAULT_HOME_SETTINGS.announceHref).trim(),
    announceTone: tone,
    announceTimerActive: !!doc?.announceTimerActive,
    announceEndsAt: doc?.announceEndsAt || null,
    announceHideWhenExpired: doc?.announceHideWhenExpired !== false,
  };
};

export const isAnnouncementVisible = (settings, now = Date.now()) => {
  if (!settings?.announceActive) return false;
  const hasCopy = Boolean(
    String(settings.announceText || "").trim() ||
      String(settings.announceHighlight || "").trim()
  );
  if (!hasCopy) return false;
  if (
    settings.announceTimerActive &&
    settings.announceHideWhenExpired &&
    settings.announceEndsAt
  ) {
    const end = new Date(settings.announceEndsAt).getTime();
    if (!Number.isNaN(end) && end <= now) return false;
  }
  return true;
};
