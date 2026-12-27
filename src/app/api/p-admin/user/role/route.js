import connectToDB from "@/lib/db/connect";
import UserModel from "@/lib/db/models/User";
import { authAdmin } from "@/lib/auth/auth-server";
import mongoose from "mongoose";

export async function PUT(req) {
  try {
    await connectToDB();

    const admin = await authAdmin();
    if (!admin) {
      return Response.json(
        { message: "شما دسترسی به این عملیات ندارید" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { id } = body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { message: "شناسه کاربر نامعتبر است" },
        { status: 400 }
      );
    }

    const user = await UserModel.findById(id);
    if (!user) {
      return Response.json(
        { message: "کاربر یافت نشد" },
        { status: 404 }
      );
    }

    const newRole = user.role === "USER" ? "ADMIN" : "USER";
    const updatedUser = await UserModel.findByIdAndUpdate(
      id,
      { $set: { role: newRole } },
      { new: true }
    );

    return Response.json(
      {
        message: `نقش کاربر با موفقیت به ${newRole === "ADMIN" ? "مدیر" : "کاربر عادی"} تغییر یافت`,
        user: { id: updatedUser._id, role: updatedUser.role },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Update role error:", err);
    return Response.json(
      { message: "خطای داخلی سرور" },
      { status: 500 }
    );
  }
}