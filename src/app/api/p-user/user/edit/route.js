import connectToDB from "@/lib/db/connect";
import UserModel from "@/lib/db/models/User";
import { authUser } from "@/lib/auth/auth-server";
import { validateEmail, validatePhone } from "@/lib/auth/auth";

export async function PUT(req) {
  try {
    await connectToDB();
    const user = await authUser();

    if (!user) {
      return Response.json(
        { message: "لطفاً وارد حساب کاربری خود شوید" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { name, email, phone } = body;

    if (!name || !name.trim()) {
      return Response.json({ message: "نام الزامی است" }, { status: 400 });
    }

    if (email && !validateEmail(email)) {
      return Response.json({ message: "ایمیل معتبر نیست" }, { status: 400 });
    }

    if (!phone || !validatePhone(phone)) {
      return Response.json(
        { message: "شماره تماس معتبر نیست" },
        { status: 400 }
      );
    }

    if (email && email.trim() !== user.email) {
      const duplicate = await UserModel.findOne({ email: email.trim() });
      if (duplicate) {
        return Response.json(
          { message: "این ایمیل قبلاً توسط کاربر دیگری ثبت شده است" },
          { status: 409 }
        );
      }
    }

    await UserModel.findByIdAndUpdate(user._id, {
      $set: {
        name: name.trim(),
        email: email?.trim() || "",
        phone: phone.trim(),
      },
    });

    return Response.json(
      { message: "اطلاعات با موفقیت ویرایش شد" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Update user error:", err);
    if (err.code === 11000) {
      return Response.json(
        { message: "ایمیل یا شماره تماس تکراری است" },
        { status: 409 }
      );
    }
    return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
  }
}