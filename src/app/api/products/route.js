import connectToDB from "@/lib/db/connect";
import ProductModel from "@/lib/db/models/Product";
import CategoryModel from "@/lib/db/models/Category";
import { writeFile } from "fs/promises";
import path from "path";
import { authAdmin } from "@/lib/auth/auth-server";
import { revalidatePath } from "next/cache";
import { invalidateHomeCache } from "@/lib/server/homeData";

export async function POST(req) {
  try {
    await connectToDB();
    const admin = await authAdmin();
    if (!admin) {
      return Response.json({ message: "شما دسترسی به این عملیات ندارید" }, { status: 403 });
    }

    const formData = await req.formData();
    const name = formData.get("name");
    const price = formData.get("price");
    const shortDescription = formData.get("shortDescription");
    const longDescription = formData.get("longDescription");
    const weight = formData.get("weight");
    const suitableFor = formData.get("suitableFor");
    const smell = formData.get("smell");
    const tags = JSON.parse(formData.get("tags"));
    const img = formData.get("img");
    const category = formData.get("category") || null;
    const stock = formData.get("stock");
    const discount = formData.get("discount");

    // اعتبارسنجی‌ها مشابه قبل
    if (!name || !name.trim()) {
      return Response.json({ message: "نام محصول الزامی است" }, { status: 400 });
    }
    const priceNum = Number(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      return Response.json({ message: "قیمت محصول باید یک عدد مثبت باشد" }, { status: 400 });
    }
    if (!shortDescription?.trim()) {
      return Response.json({ message: "توضیحات کوتاه الزامی است" }, { status: 400 });
    }
    if (!longDescription?.trim()) {
      return Response.json({ message: "توضیحات کامل الزامی است" }, { status: 400 });
    }
    const weightNum = Number(weight);
    if (isNaN(weightNum) || weightNum <= 0) {
      return Response.json({ message: "وزن باید عددی مثبت باشد" }, { status: 400 });
    }
    if (!suitableFor?.trim()) {
      return Response.json({ message: "مناسب برای الزامی است" }, { status: 400 });
    }
    if (!smell?.trim()) {
      return Response.json({ message: "میزان بو الزامی است" }, { status: 400 });
    }
    if (!Array.isArray(tags) || tags.length === 0) {
      return Response.json({ message: "حداقل یک برچسب وارد کنید" }, { status: 400 });
    }
    if (!img) {
      return Response.json({ message: "تصویر محصول الزامی است" }, { status: 400 });
    }
    if (category) {
      const cat = await CategoryModel.findById(category);
      if (!cat) {
        return Response.json({ message: "دسته‌بندی انتخابی نامعتبر است" }, { status: 400 });
      }
    }

    const stockNum = stock !== null && stock !== "" ? Number(stock) : 100;
    if (isNaN(stockNum) || stockNum < 0) {
      return Response.json({ message: "موجودی انبار باید عددی نامنفی باشد" }, { status: 400 });
    }
    const discountNum = discount === null || discount === "" ? 0 : Number(discount);
    if (isNaN(discountNum) || discountNum < 0 || discountNum > 100) {
      return Response.json({ message: "تخفیف باید بین ۰ تا ۱۰۰ باشد" }, { status: 400 });
    }

    const buffer = Buffer.from(await img.arrayBuffer());
    const filename = Date.now() + "_" + img.name;
    await writeFile(path.join(process.cwd(), "public/uploads/" + filename), buffer);

    const product = await ProductModel.create({
      name: name.trim(),
      price: priceNum,
      shortDescription: shortDescription.trim(),
      longDescription: longDescription.trim(),
      weight: weightNum,
      suitableFor: suitableFor.trim(),
      smell: smell.trim(),
      tags,
      img: `/uploads/${filename}`,
      score: 5,
      stock: stockNum,
      discount: discountNum,
      category,
    });

    invalidateHomeCache();
    revalidatePath("/");

    return Response.json({ message: "محصول با موفقیت ایجاد شد", data: product }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await connectToDB();
    const admin = await authAdmin();
    if (!admin) {
      return Response.json({ message: "شما دسترسی به این عملیات ندارید" }, { status: 403 });
    }

    const formData = await req.formData();
    const id = formData.get("id");
    const name = formData.get("name");
    const price = formData.get("price");
    const shortDescription = formData.get("shortDescription");
    const longDescription = formData.get("longDescription");
    const weight = formData.get("weight");
    const suitableFor = formData.get("suitableFor");
    const smell = formData.get("smell");
    const tags = JSON.parse(formData.get("tags"));
    const category = formData.get("category") || null;
    const img = formData.get("img");
    const stock = formData.get("stock");
    const discount = formData.get("discount");

    if (!id) {
      return Response.json({ message: "شناسه محصول الزامی است" }, { status: 400 });
    }

    const product = await ProductModel.findById(id);
    if (!product) {
      return Response.json({ message: "محصول یافت نشد" }, { status: 404 });
    }

    if (!name || !name.trim()) {
      return Response.json({ message: "نام محصول الزامی است" }, { status: 400 });
    }
    const priceNum = Number(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      return Response.json({ message: "قیمت محصول باید یک عدد مثبت باشد" }, { status: 400 });
    }
    if (!shortDescription?.trim()) {
      return Response.json({ message: "توضیحات کوتاه الزامی است" }, { status: 400 });
    }
    if (!longDescription?.trim()) {
      return Response.json({ message: "توضیحات کامل الزامی است" }, { status: 400 });
    }
    const weightNum = Number(weight);
    if (isNaN(weightNum) || weightNum <= 0) {
      return Response.json({ message: "وزن باید عددی مثبت باشد" }, { status: 400 });
    }
    if (!suitableFor?.trim()) {
      return Response.json({ message: "مناسب برای الزامی است" }, { status: 400 });
    }
    if (!smell?.trim()) {
      return Response.json({ message: "میزان بو الزامی است" }, { status: 400 });
    }
    if (!Array.isArray(tags) || tags.length === 0) {
      return Response.json({ message: "حداقل یک برچسب وارد کنید" }, { status: 400 });
    }
    if (category) {
      const cat = await CategoryModel.findById(category);
      if (!cat) {
        return Response.json({ message: "دسته‌بندی انتخابی نامعتبر است" }, { status: 400 });
      }
    }

    let stockNum = product.stock;
    if (stock !== null && stock !== "") {
      stockNum = Number(stock);
      if (isNaN(stockNum) || stockNum < 0) {
        return Response.json({ message: "موجودی انبار باید عددی نامنفی باشد" }, { status: 400 });
      }
    }

    const discountNum = discount === null || discount === "" ? 0 : Number(discount);
    if (isNaN(discountNum) || discountNum < 0 || discountNum > 100) {
      return Response.json({ message: "تخفیف باید بین ۰ تا ۱۰۰ باشد" }, { status: 400 });
    }

    let newImgPath = product.img;
    if (img && img.size > 0) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(img.type)) {
        return Response.json({ message: "فرمت تصویر مجاز نیست" }, { status: 400 });
      }
      if (img.size > 6 * 1024 * 1024) {
        return Response.json({ message: "حجم تصویر نباید بیشتر از ۶ مگابایت باشد" }, { status: 400 });
      }
      const buffer = Buffer.from(await img.arrayBuffer());
      const filename = Date.now() + "_" + img.name;
      await writeFile(path.join(process.cwd(), "public/uploads/" + filename), buffer);
      newImgPath = `/uploads/${filename}`;
    }

    const updatedProduct = await ProductModel.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        price: priceNum,
        shortDescription: shortDescription.trim(),
        longDescription: longDescription.trim(),
        weight: weightNum,
        suitableFor: suitableFor.trim(),
        smell: smell.trim(),
        tags,
        img: newImgPath,
        stock: stockNum,
        discount: discountNum,
        category,
      },
      { new: true }
    ).populate("category", "title slug").lean();

    invalidateHomeCache();
    revalidatePath("/");

    return Response.json({ message: "محصول با موفقیت ویرایش شد", product: updatedProduct }, { status: 200 });
  } catch (err) {
    console.error("Update product error:", err);
    return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await connectToDB();
    const admin = await authAdmin();
    if (!admin) {
      return Response.json({ message: "شما دسترسی به این عملیات ندارید" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return Response.json({ message: "شناسه محصول الزامی است" }, { status: 400 });
    }

    const deleted = await ProductModel.findByIdAndDelete(id);
    if (!deleted) {
      return Response.json({ message: "محصول یافت نشد" }, { status: 404 });
    }

    invalidateHomeCache();
    revalidatePath("/");

    return Response.json({ message: "محصول با موفقیت حذف شد" }, { status: 200 });
  } catch (err) {
    console.error("Delete product error:", err);
    return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
  }
}

export async function GET() {
  await connectToDB();
  const products = await ProductModel.find({}, "-__v")
    .populate("comments")
    .populate("category", "title slug")
    .lean();
  return Response.json(products);
}