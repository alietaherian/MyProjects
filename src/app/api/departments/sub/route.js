import connectToDB from "@/lib/db/connect";
import SubDepartmentModel from "@/lib/db/models/SubDepartment";

export async function POST(req) {
  try {
    await connectToDB();
    const body = await req.json();
    const { title, department } = body;

    if (!title?.trim() || !department?.trim()) {
      return Response.json({ message: "عنوان و دپارتمان الزامی هستند" }, { status: 400 });
    }

    await SubDepartmentModel.create({ title: title.trim(), department: department.trim() });

    return Response.json({ message: "زیردپارتمان با موفقیت ایجاد شد" }, { status: 201 });
  } catch (err) {
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}