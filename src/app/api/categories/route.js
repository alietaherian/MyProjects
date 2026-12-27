import connectToDB from "@/lib/db/connect";
import CategoryModel from "@/lib/db/models/Category";
import { authAdmin } from "@/lib/auth/auth-server";

export async function GET() {
    try {
        await connectToDB();
        const categories = await CategoryModel.find({}, "-__v")
            .sort({ createdAt: -1 })
            .populate("parent", "title");
        return Response.json(categories, {
            headers: {
                "Cache-Control": "public, max-age=30, stale-while-revalidate=120",
            },
        });
    } catch (err) {
        return Response.json({ message: "خطای سرور" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDB();
        const admin = await authAdmin();
        if (!admin) {
            return Response.json({ message: "دسترسی ندارید" }, { status: 403 });
        }

        const { title, slug, description, icon, parent } = await req.json();

        if (!title?.trim() || !slug?.trim()) {
            return Response.json(
                { message: "نام و اسلاگ الزامی هستند" },
                { status: 400 }
            );
        }

        const exists = await CategoryModel.findOne({ slug: slug.trim() });
        if (exists) {
            return Response.json(
                { message: "این اسلاگ قبلاً ثبت شده است" },
                { status: 409 }
            );
        }

        let parentId = null;
        if (parent) {
            const parentCat = await CategoryModel.findById(parent);
            if (!parentCat) {
                return Response.json(
                    { message: "دسته‌بندی والد یافت نشد" },
                    { status: 404 }
                );
            }
            parentId = parent;
        }

        const category = await CategoryModel.create({
            title: title.trim(),
            slug: slug.trim().toLowerCase().replace(/\s+/g, "-"),
            description: description?.trim() || "",
            icon: icon?.trim() || "",   // 👈 تغییر از "coffee" به ""
            parent: parentId,
        });

        return Response.json(category, { status: 201 });
    } catch (err) {
        return Response.json({ message: "خطای سرور" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDB();
        const admin = await authAdmin();
        if (!admin) {
            return Response.json({ message: "دسترسی ندارید" }, { status: 403 });
        }

        const { id, title, slug, description, icon, isActive, parent } =
            await req.json();
        if (!id) return Response.json({ message: "شناسه الزامی است" }, { status: 400 });

        let parentId = undefined;
        if (parent !== undefined && parent !== null) {
            const parentCat = await CategoryModel.findById(parent);
            if (!parentCat) {
                return Response.json(
                    { message: "دسته‌بندی والد یافت نشد" },
                    { status: 404 }
                );
            }
            if (String(parentCat._id) === String(id)) {
                return Response.json(
                    { message: "دسته‌بندی نمی‌تواند والد خودش باشد" },
                    { status: 400 }
                );
            }
            parentId = parent;
        } else {
            parentId = null;
        }

        const updateData = {
            title: title?.trim() || "",
            slug: slug?.trim()?.toLowerCase().replace(/\s+/g, "-"),
            description: description?.trim() || "",
            icon: icon?.trim() || "",      // 👈 اگر icon خالی بود، خالی بماند
            isActive,
        };

        if (parent !== undefined) updateData.parent = parentId;

        const updated = await CategoryModel.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true }
        ).populate("parent", "title");

        if (!updated) {
            return Response.json({ message: "دسته‌بندی یافت نشد" }, { status: 404 });
        }
        return Response.json(updated);
    } catch (err) {
        return Response.json({ message: "خطای سرور" }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        await connectToDB();
        const admin = await authAdmin();
        if (!admin) {
            return Response.json({ message: "دسترسی ندارید" }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");
        if (!id) return Response.json({ message: "شناسه الزامی است" }, { status: 400 });

        await CategoryModel.findByIdAndDelete(id);
        return Response.json({ message: "دسته‌بندی حذف شد" });
    } catch (err) {
        return Response.json({ message: "خطای سرور" }, { status: 500 });
    }
}