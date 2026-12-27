import connectToDB from "@/lib/db/connect";
import UserModel from "@/lib/db/models/User";
import {
  generateAccessToken,
  hashPassword,
  validateEmail,
  validatePhone,
  validatePassword,
} from "@/lib/auth/auth";
import { roles } from "@/lib/auth/constants";

export async function POST(req) {
  try {
    await connectToDB();

    const body = await req.json();
    const { name, phone, email, password } = body;

    if (!name?.trim()) {
      return Response.json({ message: "نام الزامی است" }, { status: 400 });
    }
    if (!validatePhone(phone)) {
      return Response.json({ message: "شماره موبایل معتبر نیست" }, { status: 400 });
    }
    if (email && !validateEmail(email)) {
      return Response.json({ message: "ایمیل معتبر نیست" }, { status: 400 });
    }
    if (!validatePassword(password)) {
      return Response.json(
        { message: "رمز عبور باید حداقل ۸ کاراکتر، شامل حرف بزرگ، کوچک و عدد باشد" },
        { status: 400 }
      );
    }

    const isUserExist = await UserModel.findOne({
      $or: [{ name }, { phone }, ...(email ? [{ email }] : [])],
    });

    if (isUserExist) {
      return Response.json(
        { message: "این نام کاربری یا ایمیل یا شماره تلفن قبلاً ثبت شده!" },
        { status: 422 }
      );
    }

    const hashedPassword = await hashPassword(password);

    // تعیین نقش کاربر
    const users = await UserModel.find({});
    const role = users.length > 0 ? roles.USER : roles.ADMIN;

    // ایجاد کاربر جدید
    const newUser = await UserModel.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role,
    });

    //اصلاح کلیدی: توکن با ایمیل کاربر ساخته شود تا authUser بتواند شناسایی کند
    const accessToken = generateAccessToken({ email: newUser.email });

    // (اختیاری) در صورت نیاز می‌توانید refreshToken هم ذخیره کنید
    // const refreshToken = generateRefreshToken({ email: newUser.email });
    // await UserModel.findByIdAndUpdate(newUser._id, { refreshToken });

    return Response.json(
      { message: "ثبت نام شما با موفقیت انجام شد", role: newUser.role || "USER" },
      {
        status: 201,
        headers: {
          "Set-Cookie": `token=${accessToken};path=/;httpOnly=true;max-age=604800`, // 7 روز
        },
      }
    );
  } catch (err) {
    console.error("Register Error:", err);
    return Response.json(
      { message: "خطای سرور", error: err.message },
      { status: 500 }
    );
  }
}