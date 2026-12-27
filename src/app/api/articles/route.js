import { writeFile, mkdir } from "fs/promises";
import path from "path";
import connectToDB from "@/lib/db/connect";
import ArticleModel from "@/lib/db/models/Article";
import { authAdmin } from "@/lib/auth/auth-server";
import { jalaliParts, slugify, splitArticleBody } from "@/lib/format/articleFormat";
import { listArticles, toPublic, invalidateArticleCache } from "@/lib/server/articleStore";
import { invalidateHomeCache } from "@/lib/server/homeData";
import { revalidatePath } from "next/cache";

const uniqueSlug = async (base) => {
  const root = base || `article-${Date.now()}`;
  let slug = root;
  let n = 2;
  while (await ArticleModel.exists({ slug })) {
    slug = `${root}-${n}`;
    n += 1;
  }
  return slug;
};

export async function GET() {
  const articles = await listArticles();
  return Response.json(articles, {
    headers: {
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}

export async function POST(req) {
  try {
    await connectToDB();
    const admin = await authAdmin();
    if (!admin) {
      return Response.json({ message: "شما دسترسی به این عملیات ندارید" }, { status: 403 });
    }

    const formData = await req.formData();
    const title = String(formData.get("title") || "").trim();
    const excerpt = String(formData.get("excerpt") || "").trim();
    const tag = String(formData.get("tag") || "").trim();
    const author = String(formData.get("author") || "گت کافی").trim() || "گت کافی";
    const bodyRaw = String(formData.get("body") || "");
    const requestedSlug = slugify(formData.get("slug") || title);
    const img = formData.get("img");

    if (!title) {
      return Response.json({ message: "عنوان مقاله الزامی است" }, { status: 400 });
    }
    if (!excerpt) {
      return Response.json({ message: "خلاصه مقاله الزامی است" }, { status: 400 });
    }
    if (!tag) {
      return Response.json({ message: "برچسب مقاله الزامی است" }, { status: 400 });
    }
    const body = splitArticleBody(bodyRaw);
    if (!body.length) {
      return Response.json({ message: "متن مقاله الزامی است" }, { status: 400 });
    }
    if (!img || typeof img === "string" || !img.size) {
      return Response.json({ message: "تصویر مقاله الزامی است" }, { status: 400 });
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(img.type)) {
      return Response.json({ message: "فرمت تصویر مجاز نیست (jpg, png, webp)" }, { status: 400 });
    }
    if (img.size > 6 * 1024 * 1024) {
      return Response.json({ message: "حجم تصویر نباید بیشتر از ۶ مگابایت باشد" }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), "public/uploads");
    await mkdir(uploadsDir, { recursive: true });
    const safeName = String(img.name || "article")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-80);
    const filename = `${Date.now()}_${safeName}`;
    await writeFile(path.join(uploadsDir, filename), Buffer.from(await img.arrayBuffer()));

    const dateParts = jalaliParts();
    const article = await ArticleModel.create({
      slug: await uniqueSlug(requestedSlug),
      title,
      excerpt,
      tag,
      author,
      body,
      img: `/uploads/${filename}`,
      comments: [],
      ...dateParts,
    });

    revalidatePath("/blog");
    revalidatePath("/");
    invalidateArticleCache();
    invalidateHomeCache();
    return Response.json(
      { message: "مقاله با موفقیت ایجاد شد", article: toPublic(article) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create article error:", err);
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

    const id = new URL(req.url).searchParams.get("id");
    if (!id) {
      return Response.json({ message: "شناسه مقاله الزامی است" }, { status: 400 });
    }

    const deleted = await ArticleModel.findByIdAndDelete(id);
    if (!deleted) {
      return Response.json({ message: "مقاله یافت نشد" }, { status: 404 });
    }

    revalidatePath("/blog");
    revalidatePath("/");
    invalidateArticleCache();
    invalidateHomeCache();
    if (deleted.slug) revalidatePath(`/blog/${deleted.slug}`);
    return Response.json({ message: "مقاله حذف شد" }, { status: 200 });
  } catch (err) {
    console.error("Delete article error:", err);
    return Response.json({ message: "خطای داخلی سرور" }, { status: 500 });
  }
}
