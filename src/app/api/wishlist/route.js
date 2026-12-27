import connectToDB from "@/lib/db/connect";
import WishlistModel from "@/lib/db/models/Wishlist";
import mongoose from "mongoose";
import { authUser } from "@/lib/auth/auth-server";

const serializeProduct = (product) => {
  if (!product) return null;
  return {
    _id: String(product._id),
    name: product.name,
    price: product.price,
    score: product.score,
    img: product.img,
    discount: product.discount || 0,
    stock: product.stock,
    category: product.category
      ? {
          _id: String(product.category._id || product.category),
          title: product.category.title || "",
        }
      : null,
  };
};

export async function GET() {
  try {
    await connectToDB();
    const user = await authUser();
    if (!user) {
      return Response.json({ count: 0, ids: [], items: [] });
    }

    const rows = await WishlistModel.find({ user: user._id })
      .populate({
        path: "product",
        select: "name price score img discount stock category",
        populate: { path: "category", select: "title" },
      })
      .sort({ createdAt: -1 })
      .lean();

    const items = rows.map((row) => serializeProduct(row.product)).filter(Boolean);

    return Response.json({
      count: items.length,
      ids: items.map((item) => item._id),
      items,
    });
  } catch (err) {
    return Response.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectToDB();
    const user = await authUser();
    if (!user) {
      return Response.json({ message: "ابتدا وارد شوید" }, { status: 401 });
    }

    const body = await req.json();
    const product = body.product;
    if (!product || !mongoose.Types.ObjectId.isValid(product)) {
      return Response.json({ message: "شناسه محصول نامعتبر است" }, { status: 400 });
    }

    const existing = await WishlistModel.findOne({
      user: user._id,
      product,
    });
    if (existing) {
      return Response.json(
        { message: "این محصول قبلاً به علاقه‌مندی‌ها اضافه شده است" },
        { status: 409 }
      );
    }

    await WishlistModel.create({ user: user._id, product });
    return Response.json({ message: "به علاقه‌مندی‌ها اضافه شد" }, { status: 201 });
  } catch (err) {
    return Response.json({ message: err.message }, { status: 500 });
  }
}
