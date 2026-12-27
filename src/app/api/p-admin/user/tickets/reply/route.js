import connectToDB from "@/lib/db/connect";
import TicketModel from "@/lib/db/models/Ticket";
import { authUser } from "@/lib/auth/auth-server";

export async function POST(req) {
    try {
        await connectToDB();

        const user = await authUser();
        if (!user) {
            return Response.json(
                { message: "لطفاً وارد حساب کاربری خود شوید" },
                { status: 401 }
            );
        }

        const reqBody = await req.json();
        const { title, body, department, subDepartment, priority, ticketID } = reqBody;

        if (!body || !body.trim()) {
            return Response.json(
                { message: "متن پاسخ نمی‌تواند خالی باشد" },
                { status: 400 }
            );
        }

        if (ticketID) {
            const mainTicket = await TicketModel.findById(ticketID);
            if (!mainTicket) {
                return Response.json(
                    { message: "تیکت اصلی یافت نشد" },
                    { status: 404 }
                );
            }
            mainTicket.hasAnswer = true;
            await mainTicket.save();
        }

        const answerTicket = await TicketModel.create({
            title: title || "پاسخ",
            body: body.trim(),
            department,
            subDepartment,
            priority: priority || 1,
            user: user._id,
            hasAnswer: false,
            isAnswer: true,
            mainTicket: ticketID,
        });

        return Response.json(
            { message: "پاسخ با موفقیت ثبت شد", answer: answerTicket },
            { status: 201 }
        );
    } catch (err) {
        console.error("Answer Ticket Error:", err);
        return Response.json(
            { message: err.message || "خطای داخلی سرور" },
            { status: 500 }
        );
    }
}