import connectToDB from "@/lib/db/connect";
import ProductModel from "@/lib/db/models/Product";
import mongoose from "mongoose";

const serialize = (product) => ({
  _id: String(product._id),
  name: product.name,
  price: product.price,
  discount: product.discount || 0,
  stock: product.stock,
  weight: product.weight,
  smell: product.smell,
  suitableFor: product.suitableFor,
  score: product.score,
  img: product.img,
  tags: product.tags || [],
  shortDescription: product.shortDescription || "",
  category: product.category
    ? { title: product.category.title || "" }
    : null,
});

export async function GET(req) {
  try {
    await connectToDB();
    const ids = (new URL(req.url).searchParams.get("ids") || "")
      .split(",")
      .map((id) => id.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .slice(0, 4);

    if (!ids.length) {
      return Response.json({ items: [] });
    }

    const rows = await ProductModel.find({ _id: { $in: ids } })
      .populate("category", "title")
      .lean();

    const map = new Map(rows.map((row) => [String(row._id), row]));
    const items = ids.map((id) => map.get(id)).filter(Boolean).map(serialize);

    return Response.json({ items });
  } catch (err) {
    return Response.json({ message: err.message }, { status: 500 });
  }
}
