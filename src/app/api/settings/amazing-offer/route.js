import connectToDB from "@/lib/db/connect";
import SiteSettingModel from "@/lib/db/models/SiteSetting";
import { authAdmin } from "@/lib/auth/auth-server";

const parseEndsAt = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("INVALID_DATE");
  }
  return parsed;
};

export async function GET() {
  try {
    await connectToDB();
    const doc = await SiteSettingModel.findOne({ key: "home" }).lean();
    return Response.json({
      amazingActive: !!doc?.amazingActive,
      amazingEndsAt: doc?.amazingEndsAt || null,
    });
  } catch (err) {
    console.error(err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}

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
    const amazingActive = !!body.amazingActive;
    let amazingEndsAt = null;
    try {
      amazingEndsAt = parseEndsAt(body.amazingEndsAt);
    } catch {
      return Response.json({ message: "تاریخ نامعتبر است" }, { status: 400 });
    }

    const doc = await SiteSettingModel.findOneAndUpdate(
      { key: "home" },
      { $set: { key: "home", amazingActive, amazingEndsAt } },
      { upsert: true, returnDocument: "after" }
    ).lean();

    return Response.json({
      message: "تنظیمات شگفت‌انگیز ذخیره شد",
      amazingActive: !!doc?.amazingActive,
      amazingEndsAt: doc?.amazingEndsAt || null,
    });
  } catch (err) {
    console.error("Amazing offer save error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
