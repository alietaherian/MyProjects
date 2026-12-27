const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export const toFaDigits = (value) =>
  String(value ?? "").replace(/\d/g, (digit) => FA_DIGITS[digit]);

export const formatPhone = (value) => {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("98") && digits.length === 12) digits = `0${digits.slice(2)}`;
  if (digits.length === 10 && digits.startsWith("9")) digits = `0${digits}`;
  return toFaDigits(digits);
};

export const faNum = (value) => {
  if (value === null || value === undefined || value === "") return "۰";
  const num = Number(value);
  if (Number.isNaN(num)) return toFaDigits(value);

  const abs = Math.abs(num);
  const [intPart, decPart] = String(abs).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  const signed = num < 0 ? `-${grouped}` : grouped;
  const withDecimal = decPart ? `${signed}.${decPart}` : signed;
  return toFaDigits(withDecimal);
};
