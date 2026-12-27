import connectToDB from "@/lib/db/connect";
import { cookies } from "next/headers";
import UserModel from "@/lib/db/models/User";
import { generateAccessToken, verifyAccessToken } from "@/lib/auth/auth";

export async function POST(req) {
  try {
    await connectToDB();
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refresh-token")?.value;

    if (!refreshToken) {
      return Response.json(
        { message: "رفرش توکن وجود ندارد" },
        { status: 401 }
      );
    }

    const tokenPayload = verifyAccessToken(refreshToken);
    if (!tokenPayload) {
      return Response.json(
        { message: "رفرش توکن نامعتبر یا منقضی شده" },
        { status: 401 }
      );
    }

    const user = await UserModel.findOne({ refreshToken });
    if (!user) {
      return Response.json(
        { message: "کاربری با این توکن یافت نشد" },
        { status: 401 }
      );
    }

    const newAccessToken = generateAccessToken({ email: user.email });

    return Response.json(
      { message: "اکسس توکن جدید با موفقیت ساخته شد" },
      {
        status: 200,
        headers: {
          "Set-Cookie": `token=${newAccessToken};path=/;httpOnly=true;`,
        },
      }
    );
  } catch (err) {
    console.error("Refresh Token Error:", err);
    return Response.json(
      { message: "خطای داخلی سرور" },
      { status: 500 }
    );
  }
}