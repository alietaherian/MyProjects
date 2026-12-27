import connectToDB from "@/lib/db/connect";
import TicketModel from "@/lib/db/models/Ticket";
import { authAdmin } from "@/lib/auth/auth-server";
import mongoose from "mongoose";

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
                { message: "شناسه تیکت نامعتبر است" },
                { status: 400 }
            );
        }

        const deletedTicket = await TicketModel.findByIdAndDelete(id);
        if (!deletedTicket) {
            return Response.json(
                { message: "تیکت یافت نشد" },
                { status: 404 }
            );
        }

        return Response.json(
            { message: "تیکت با موفقیت حذف شد" },
            { status: 200 }
        );
    } catch (err) {
        console.error("Delete ticket error:", err);
        return Response.json(
            { message: "خطای داخلی سرور" },
            { status: 500 }
        );
    }
}