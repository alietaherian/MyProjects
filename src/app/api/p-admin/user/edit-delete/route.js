import connectToDB from "@/lib/db/connect";
import UserModel from "@/lib/db/models/User";
import { authAdmin } from "@/lib/auth/auth-server";
import { validateEmail, validatePhone } from "@/lib/auth/auth";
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
        const { id, name, email, phone } = body;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return Response.json(
                { message: "شناسه کاربر نامعتبر است" },
                { status: 400 }
            );
        }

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

        const targetUser = await UserModel.findById(id);
        if (!targetUser) {
            return Response.json({ message: "کاربر یافت نشد" }, { status: 404 });
        }

        if (email && email.trim() !== targetUser.email) {
            const duplicate = await UserModel.findOne({ email: email.trim() });
            if (duplicate) {
                return Response.json(
                    { message: "این ایمیل قبلاً توسط کاربر دیگری ثبت شده است" },
                    { status: 409 }
                );
            }
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    name: name.trim(),
                    email: email?.trim() || "",
                    phone: phone.trim(),
                },
            },
            { new: true }
        ).select("-password -refreshToken");

        return Response.json({
            message: "اطلاعات کاربر با موفقیت ویرایش شد",
            user: updatedUser,
        });
    } catch (err) {
        console.error("Admin Update User Error:", err);
        if (err.code === 11000) {
            return Response.json(
                { message: "ایمیل یا شماره تماس تکراری است" },
                { status: 409 }
            );
        }
        return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
    }
}

export async function DELETE(req) {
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

        const deletedUser = await UserModel.findByIdAndDelete(id);
        if (!deletedUser) {
            return Response.json({ message: "کاربر یافت نشد" }, { status: 404 });
        }

        return Response.json(
            { message: "کاربر با موفقیت حذف شد" },
            { status: 200 }
        );
    } catch (err) {
        console.error("Delete user error:", err);
        return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
    }
}