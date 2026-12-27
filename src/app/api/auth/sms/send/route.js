import connectToDB from "@/lib/db/connect";
import OtpModel from "@/lib/db/models/Otp";
import UserModel from "@/lib/db/models/User";
import { sendPatternSMS } from "@/lib/sms/kavenegar";

const MAX_REQUESTS = 3;
const BLOCK_DURATION_MS = 60_000; // ۱ دقیقه

export async function POST(req) {
  try {
    await connectToDB();
    const { phone, purpose } = await req.json();

    if (!phone) {
      return Response.json({ message: "شماره تلفن الزامی است" }, { status: 400 });
    }

    // بررسی وجود کاربر
    const existingUser = await UserModel.findOne({ phone });

    // اگر هدف "register" باشد و کاربر از قبل وجود داشته باشد → خطا
    if (purpose === "register" && existingUser) {
      return Response.json(
        { message: "این شماره قبلاً ثبت‌ نام کرده است" },
        { status: 409 }
      );
    }

    // اگر هدف "login" باشد و کاربر وجود نداشته باشد → خطا
    if (purpose === "login" && !existingUser) {
      return Response.json(
        { message: "کاربری با این شماره یافت نشد" },
        { status: 404 }
      );
    }

    // محدودیت تعداد درخواست
    const oneMinuteAgo = new Date(Date.now() - BLOCK_DURATION_MS);
    const recentCount = await OtpModel.countDocuments({
      phone,
      updatedAt: { $gte: oneMinuteAgo },
    });

    if (recentCount >= MAX_REQUESTS) {
      return Response.json(
        { message: "تعداد درخواست‌ های مجاز به پایان رسیده. یک دقیقه دیگر تلاش کنید" },
        { status: 429 }
      );
    }

    // تولید کد ۶ رقمی
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expTime = Date.now() + 120_000; // ۲ دقیقه

    // ارسال پیامک از طریق کاوه‌نگار
    await sendPatternSMS(phone, code, "Verify");  // نام قالب خود را جایگزین کنید

    // ذخیره در دیتابیس
    await OtpModel.create({ phone, code, expTime });

    return Response.json(
      { message: "کد تأیید با موفقیت ارسال شد" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Send OTP error:", err);
    return Response.json(
      { message: err.message || "خطای داخلی سرور" },
      { status: 500 }
    );
  }
}