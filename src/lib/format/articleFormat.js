const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export const jalaliParts = (value = new Date()) => {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("en-u-ca-persian", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(date);
  const read = (type) => Number(parts.find((part) => part.type === type)?.value);
  const monthIndex = (read("month") || 1) - 1;
  return {
    day: read("day") || 1,
    month: PERSIAN_MONTHS[monthIndex] || PERSIAN_MONTHS[0],
    year: read("year") || 1404,
  };
};

export const slugify = (value) => {
  const slug = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug;
};

export const splitArticleBody = (value) =>
  String(value || "")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
