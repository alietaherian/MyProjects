import connectToDB from "@/lib/db/connect";
import DiscountModel from "@/lib/db/models/Discount";

export async function PUT(req) {
  try {
    await connectToDB();
    const body = await req.json();
    const { code } = body;

    if (!code || !code.trim()) {
      return Response.json(
        { message: "کد تخفیف نمی‌تواند خالی باشد" },
        { status: 400 }
      );
    }

    const discount = await DiscountModel.findOne({ code: code.trim() });

    if (!discount) {
      return Response.json(
        { message: "کد تخفیف یافت نشد" },
        { status: 404 }
      );
    }

    if (discount.maxUse && discount.uses >= discount.maxUse) {
      return Response.json(
        { message: "حداکثر استفاده از این کد به پایان رسیده" },
        { status: 422 }
      );
    }

    discount.uses += 1;
    await discount.save();

    return Response.json(discount, { status: 200 });
  } catch (err) {
    console.error("Discount use error:", err);
    return Response.json(
      { message: "خطای داخلی سرور" },
      { status: 500 }
    );
  }
}                                                                               