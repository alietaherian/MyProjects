import connectToDB from "@/lib/db/connect";
import DepartmentModel from "@/lib/db/models/Department";

export async function POST(req) {
  try {
    await connectToDB();
    const body = await req.json();
    const { title } = body;

    if (!title?.trim()) {
      return Response.json({ message: "عنوان دپارتمان الزامی است" }, { status: 400 });
    }

    await DepartmentModel.create({ title: title.trim() });

    return Response.json({ message: "دپارتمان با موفقیت ایجاد شد" }, { status: 201 });
  } catch (err) {
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}

export async function GET() {
  await connectToDB();
  const departments = await DepartmentModel.find({});
  return Response.json(departments);
}