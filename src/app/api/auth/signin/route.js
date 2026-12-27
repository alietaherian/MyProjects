import {
  generateAccessToken,
  generateRefreshToken,
  validateEmail,
  validatePassword,
  verifyPassword,
} from "@/lib/auth/auth";
import UserModel from "@/lib/db/models/User";
import connectToDB from "@/lib/db/connect";

export async function POST(req) {
  try {
    await connectToDB();
    const body = await req.json();
    const { email, password } = body;

    const isValidEmail = validateEmail(email);
    const isValidPassword = validatePassword(password);

    if (!isValidEmail || !isValidPassword) {
      return Response.json(
        { message: "ایمیل یا رمز عبور معتبر نیست" },
        { status: 400 }
      );
    }

    const user = await UserModel.findOne({ email });

    if (!user) {
      return Response.json(
        { message: "کاربری با این ایمیل یافت نشد" },
        { status: 422 }
      );
    }

    const isCorrectPassword = await verifyPassword(password, user.password);

    if (!isCorrectPassword) {
      return Response.json(
        { message: "ایمیل یا رمز عبور نادرست است" },
        { status: 401 }
      );
    }

    const accessToken = generateAccessToken({ email });
    const refreshToken = generateRefreshToken({ email });

    await UserModel.findOneAndUpdate(
      { email },
      { $set: { refreshToken } }
    );

    const headers = new Headers();
    headers.append("Set-Cookie", `token=${accessToken};path=/;httpOnly=true;`);
    headers.append("Set-Cookie", `refresh-token=${refreshToken};path=/;httpOnly=true;`);

    return Response.json(
      { message: "ورود با موفقیت انجام شد", role: user.role || "USER" },
      { status: 200, headers }
    );
  } catch (err) {
    console.error("Login Error:", err);
    return Response.json(
      { message: "خطای سرور", error: err.message },
      { status: 500 }
    );
  }
}