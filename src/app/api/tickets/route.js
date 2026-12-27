import connectToDB from "@/lib/db/connect";
import { authUser } from "@/lib/auth/auth-server";
import TicketModel from "@/lib/db/models/Ticket";

export async function POST(req) {
  try {
    await connectToDB();
    const user = await authUser();
    if (!user) {
      return Response.json({ message: "لطفا وارد شوید" }, { status: 401 });
    }

    const reqBody = await req.json();
    const { title, body, department, subDepartment, priority } = reqBody;

    if (!title?.trim() || !body?.trim() || !department?.trim() || !subDepartment?.trim() || !priority?.trim()) {
      return Response.json({ message: "همه فیلدها الزامی هستند" }, { status: 400 });
    }

    await TicketModel.create({
      title: title.trim(),
      body: body.trim(),
      department: department.trim(),
      subDepartment: subDepartment.trim(),
      priority: priority.trim(),
      user: user._id,
    });

    return Response.json({ message: "تیکت با موفقیت ثبت شد" }, { status: 201 });
  } catch (err) {
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}