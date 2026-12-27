import connectToDB from "@/lib/db/connect";
import mongoose from "mongoose";
import SubDepartmentModel from "@/lib/db/models/SubDepartment";

export async function GET(req, { params }) {
  try {
    await connectToDB();
    const { id } = params;   // شناسه دپارتمان از URL گرفته می‌شود

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { message: "شناسهٔ دپارتمان نامعتبر است" },
        { status: 422 }
      );
    }

    const subDepartments = await SubDepartmentModel.find({ department: id });

    return Response.json(subDepartments, { status: 200 });
  } catch (err) {
    
    return Response.json(
      { message: err.message || "خطای سرور" },
      { status: 500 }
    );
  }
}