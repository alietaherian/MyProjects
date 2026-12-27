import connectToDB from "@/lib/db/connect";
import ContactModel from "@/lib/db/models/Contact";

function isValidEmail(email) {
  const trimmed = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) return false;

  const [localPart, domain] = trimmed.split("@");
  if (localPart.startsWith(".") || localPart.endsWith(".")) return false;
  if (domain.startsWith(".") || domain.endsWith(".")) return false;
  if (localPart.includes("..") || domain.includes("..")) return false;

  const tld = domain.split(".").pop();
  return /^[a-zA-Z]{2,}$/.test(tld);
}

function isValidPhone(phone) {
  return /^(\+98|0)?9\d{9}$/.test(phone.trim());
}

export async function POST(req) {
  try {
    await connectToDB();
    const body = await req.json();
    const { name, email, phone, company, message } = body;

    // Validation
    if (!name || typeof name !== "string" || !name.trim()) {
      return Response.json({ message: "نام الزامی است" }, { status: 400 });
    }

    if (!email || typeof email !== "string" || !email.trim()) {
      return Response.json({ message: "ایمیل الزامی است" }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return Response.json({ message: "فرمت ایمیل نامعتبر است" }, { status: 400 });
    }

    if (!phone || typeof phone !== "string" || !phone.trim()) {
      return Response.json({ message: "شماره تماس الزامی است" }, { status: 400 });
    }
    if (!isValidPhone(phone)) {
      return Response.json({ message: "شماره تماس معتبر نیست" }, { status: 400 });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return Response.json({ message: "متن درخواست الزامی است" }, { status: 400 });
    }

    // ذخیره در دیتابیس (company اختیاری)
    await ContactModel.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      company: company?.trim() || "",
      message: message.trim(),
    });

    return Response.json({ message: "Message saved successfully ^^" }, { status: 201 });
  } catch (err) {
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}