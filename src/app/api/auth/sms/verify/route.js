import connectToDB from "@/lib/db/connect";
import OtpModel from "@/lib/db/models/Otp";
import UserModel from "@/lib/db/models/User";
import { generateAccessToken, generateRefreshToken } from "@/lib/auth/auth";

export async function POST(req) {
    try {
        await connectToDB();
        const { phone, code } = await req.json();

        if (!phone || !code) {
            return Response.json(
                { message: "شماره و کد الزامی هستند" },
                { status: 400 }
            );
        }

        // یافتن آخرین کد معتبر
        const otp = await OtpModel.findOne({ phone, code }).sort({ createdAt: -1 });
        if (!otp || otp.expTime < Date.now()) {
            return Response.json(
                { message: "کد نامعتبر یا منقضی شده است" },
                { status: 401 }
            );
        }

        // جستجوی کاربر (اگر قبلاً ثبت‌نام کرده باشد) یا ایجاد کاربر جدید
        let user = await UserModel.findOne({ phone });
        if (!user) {
            // ثبت‌نام سریع (نام پیش‌فرض)
            user = await UserModel.create({
                phone,
                name: "کاربر جدید",
                role: "USER",
            });
        }

        // تولید توکن‌ها
        const accessToken = generateAccessToken({ email: user.email || user.phone });
        const refreshToken = generateRefreshToken({ email: user.email || user.phone });

        // ذخیره refreshToken در دیتابیس (اختیاری)
        user.refreshToken = refreshToken;
        await user.save();

        // حذف کد استفاده‌شده (اختیاری)
        await OtpModel.deleteOne({ _id: otp._id });

        return Response.json(
            { message: "ورود با موفقیت انجام شد", role: user.role || "USER" },
            {
                status: 200,
                headers: {
                    "Set-Cookie": `token=${accessToken};path=/;httpOnly=true;max-age=604800`,
                },
            }
        );
    } catch (err) {
        console.error("Verify OTP error:", err);
        return Response.json(
            { message: "خطای داخلی سرور" },
            { status: 500 }
        );
    }
}