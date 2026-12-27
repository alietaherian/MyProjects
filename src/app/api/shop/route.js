import { getShopData } from "@/lib/server/shopQuery";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const raw = Object.fromEntries(searchParams.entries());
    const data = await getShopData(raw);

    if (data.missing) {
      return Response.json({ message: "دسته‌بندی یافت نشد" }, { status: 404 });
    }

    return Response.json(data);
  } catch (err) {
    console.error("Shop API error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
