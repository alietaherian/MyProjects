/* import connectToDB from "@/lib/db/connect";
import CommentModel from "@/lib/db/models/Comment";
import ProductModel from "@/lib/db/models/Product";

export async function POST(req) {
  try {
    await connectToDB(); 

    const reqBody = await req.json();
    const { username, body, email, score, productID } = reqBody;

    //  Validation
    if (!username?.trim() || !body?.trim() || !email?.trim() || !productID) {
      return Response.json(
        { message: "تمام فیلدهای الزامی را پر کنید" },
        { status: 400 }
      );
    }

    const comment = await CommentModel.create({
      username: username.trim(),
      body: body.trim(),
      email: email.trim(),
      score,
      isAccept: false,
      product: productID, 
    });

    await ProductModel.findOneAndUpdate(
      { _id: productID },
      { $push: { comments: comment._id } }
    );

    //  مستقیم خود comment رو برمیگردونیم، نه wrapped در data
    return Response.json(comment, { status: 201 });
  } catch (err) {
    console.error("Create Comment Error:", err); //  لاگ خطا
    return Response.json({ message: "خطای سرور", error: err.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    await connectToDB();

    await CommentModel.findOneAndUpdate(
      {},
      {
        isAccept: true,
      }
    );

    const { searchParams } = new URL(req.url);
    const productID = searchParams.get("productID");

    //  اگه productID داده بشه، فقط کامنت‌های همون محصول
    const filter = productID ? { product: productID } : {};

    const comments = await CommentModel.find(filter, "-__v").sort({ date: -1 });

    return Response.json(comments);
  } catch (err) {
    console.error("Get Comments Error:", err);
    return Response.json({ message: "خطای سرور", error: err.message }, { status: 500 });
  }
} */

import connectToDB from "@/lib/db/connect";
import CommentModel from "@/lib/db/models/Comment";
import ProductModel from "@/lib/db/models/Product";

export async function POST(req) {
  try {
    await connectToDB();

    const reqBody = await req.json();
    const { username, body, email, score, productID, user } = reqBody; // user اضافه شد

    // Validation – حالا user هم چک می‌شود
    if (!username?.trim() || !body?.trim() || !email?.trim() || !productID || !user) {
      return Response.json(
        { message: "تمام فیلدهای الزامی را پر کنید (شامل شناسه کاربر)" },
        { status: 400 }
      );
    }

    const comment = await CommentModel.create({
      user,                     // ذخیره شناسه کاربر
      username: username.trim(),
      body: body.trim(),
      email: email.trim(),
      score,
      isAccept: false,
      product: productID,       // توجه: فیلد product (نه productID) استفاده شده
    });

    await ProductModel.findOneAndUpdate(
      { _id: productID },
      { $push: { comments: comment._id } }
    );

    // برگرداندن خود comment (همان شیء ذخیره‌شده)
    return Response.json(comment, { status: 201 });
  } catch (err) {
    console.error("Create Comment Error:", err);
    return Response.json({ message: "خطای سرور", error: err.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    await connectToDB();

    const { searchParams } = new URL(req.url);
    const productID = searchParams.get("productID");

    const filter = productID ? { product: productID } : {};

    const comments = await CommentModel.find(filter, "-__v").sort({ date: -1 });

    return Response.json(comments);
  } catch (err) {
    console.error("Get Comments Error:", err);
    return Response.json({ message: "خطای سرور", error: err.message }, { status: 500 });
  }
}