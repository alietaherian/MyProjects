import connectToDB from "@/lib/db/connect";
import DiscountModel from "@/lib/db/models/Discount";
import { authAdmin } from "@/lib/auth/auth-server";

export async function POST(req) {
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
    const { code, percent, maxUse } = body;

    if (!code || !code.trim()) {
      return Response.json(
        { message: "کد تخفیف الزامی است" },
        { status: 400 }
      );
    }

    if (percent === undefined || percent === null || isNaN(percent)) {
      return Response.json(
        { message: "درصد تخفیف باید یک عدد باشد" },
        { status: 400 }
      );
    }
    if (percent < 1 || percent > 100) {
      return Response.json(
        { message: "درصد تخفیف باید بین ۱ تا ۱۰۰ باشد" },
        { status: 400 }
      );
    }

    if (maxUse !== undefined && maxUse !== null && maxUse !== "") {
      if (isNaN(maxUse) || Number(maxUse) < 1) {
        return Response.json(
          { message: "حداکثر استفاده باید عددی مثبت باشد" },
          { status: 400 }
        );
      }
    }

    const newDiscount = await DiscountModel.create({
      code: code.trim(),
      percent: Number(percent),
      maxUse: maxUse ? Number(maxUse) : undefined,
      uses: 0,
    });

    return Response.json(
      { message: "کد تخفیف با موفقیت ایجاد شد", discount: newDiscount },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create discount error:", err);
    return Response.json(
      { message: err.message || "خطای داخلی سرور" },
      { status: 500 }
    );
  }
}