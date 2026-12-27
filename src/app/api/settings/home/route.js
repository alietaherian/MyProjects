import connectToDB from "@/lib/db/connect";
import SiteSettingModel from "@/lib/db/models/SiteSetting";
import { authAdmin } from "@/lib/auth/auth-server";
import { normalizeHomeSettings } from "@/lib/catalog/homeSettings";
import { invalidateHomeCache } from "@/lib/server/homeData";
import { revalidatePath } from "next/cache";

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
    return Response.json(normalizeHomeSettings(doc), {
      headers: {
        "Cache-Control": "public, max-age=30, stale-while-revalidate=120",
      },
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
    let amazingEndsAt = null;
    let announceEndsAt = null;
    try {
      amazingEndsAt = parseEndsAt(body.amazingEndsAt);
      announceEndsAt = parseEndsAt(body.announceEndsAt);
    } catch {
      return Response.json({ message: "تاریخ نامعتبر است" }, { status: 400 });
    }

    const payload = {
      key: "home",
      amazingActive: !!body.amazingActive,
      amazingEndsAt,
      showLatest: body.showLatest !== false,
      showAmazing: body.showAmazing !== false,
      showSales: body.showSales !== false,
      showPopular: body.showPopular !== false,
      showBrands: body.showBrands !== false,
      announceActive: !!body.announceActive,
      announceText: String(body.announceText || "").trim(),
      announceHighlight: String(body.announceHighlight || "").trim(),
      announceHref: String(body.announceHref || "").trim(),
      announceTone: body.announceTone === "wine" ? "wine" : "forest",
      announceTimerActive: !!body.announceTimerActive,
      announceEndsAt,
      announceHideWhenExpired: body.announceHideWhenExpired !== false,
    };

    const doc = await SiteSettingModel.findOneAndUpdate(
      { key: "home" },
      { $set: payload },
      { upsert: true, returnDocument: "after" }
    ).lean();

    revalidatePath("/");
    invalidateHomeCache();

    return Response.json({
      message: "تنظیمات اسلایدرها ذخیره شد",
      ...normalizeHomeSettings(doc),
    });
  } catch (err) {
    console.error("Home settings save error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
