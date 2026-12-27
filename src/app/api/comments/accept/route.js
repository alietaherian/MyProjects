import connectToDB from "@/lib/db/connect";
import CommentModel from "@/lib/db/models/Comment";
import { authAdmin } from "@/lib/auth/auth-server";
import mongoose from "mongoose";

export async function PUT(req) {
  try {
    await connectToDB();

    const admin = await authAdmin();
    if (!admin) {
      return Response.json(
        { message: "شما به این عملیات دسترسی ندارید" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { id } = body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { message: "شناسه کامنت نامعتبر است" },
        { status: 400 }
      );
    }

    const comment = await CommentModel.findById(id);
    if (!comment) {
      return Response.json(
        { message: "کامنت یافت نشد" },
        { status: 404 }
      );
    }

    await CommentModel.findByIdAndUpdate(id, {
      $set: { isAccept: true },
    });

    return Response.json(
      { message: "کامنت با موفقیت تأیید شد" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Accept comment error:", err);
    return Response.json(
      { message: "خطای داخلی سرور" },
      { status: 500 }
    );
  }
}