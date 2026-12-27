"use client";
import { useState } from "react";
import { notify, confirmDialog } from "@/lib/client/notify";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import CategoryIcon from "@/components/ui/categoryicon/CategoryIcon";
import PanelSelect from "@/components/ui/form/PanelSelect";

const ICON_OPTIONS = [
    { value: "", label: "بدون آیکون" },
    { value: "coffee", label: "قهوه" },
    { value: "espresso", label: "اسپرسو" },
    { value: "turkish", label: "قهوه ترک" },
    { value: "french", label: "فرانسه" },
    { value: "capsule", label: "کپسول" },
    { value: "instant", label: "فوری" },
    { value: "cappuccino", label: "کاپوچینو" },
];

const getParentId = (parent) => (parent?._id ? parent._id : parent);

const buildTree = (flatList) => {
    const map = {};
    flatList.forEach((cat) => {
        map[cat._id] = { ...cat, children: [] };
    });
    const roots = [];
    flatList.forEach((cat) => {
        const parentId = getParentId(cat.parent);
        if (parentId && map[parentId]) {
            map[parentId].children.push(map[cat._id]);
        } else {
            roots.push(map[cat._id]);
        }
    });
    return roots;
};

const flattenTree = (nodes, level = 0) => {
    let result = [];
    nodes.forEach((node) => {
        result.push({ ...node, level });
        if (node.children && node.children.length) {
            result = result.concat(flattenTree(node.children, level + 1));
        }
    });
    return result;
};

export default function CategoriesTable({ categories, onDelete, onEdit }) {
    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({});

    const displayCategories = flattenTree(buildTree(categories));
    const categoryMap = Object.fromEntries(categories.map((c) => [c._id, c]));

    // دریافت شناسه‌های همهٔ زیردسته‌های یک دسته (بازگشتی)
    const getDescendantIds = (id, allCategories) => {
        let result = [];
        allCategories.forEach((cat) => {
            const parentId = getParentId(cat.parent);
            if (parentId === id) {
                result.push(cat._id);
                result = result.concat(getDescendantIds(cat._id, allCategories));
            }
        });
        return result;
    };

    const startEdit = (cat) => {
        setEditingId(cat._id);
        setEditData({
            title: cat.title,
            slug: cat.slug,
            description: cat.description,
            icon: cat.icon,
            isActive: cat.isActive,
            parent: getParentId(cat.parent) || "",
        });
    };

    const saveEdit = async () => {
        try {
            const res = await fetch("/api/categories", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: editingId, ...editData }),
            });
            const data = await res.json();
            if (res.ok) {
                onEdit(data);
                setEditingId(null);
                notify.success("ویرایش شد");
            } else {
                notify.error(data.message);
            }
        } catch {
            notify.error("خطا در ارتباط با سرور");
        }
    };

    const deleteCategory = async (id) => {
        const ok = await confirmDialog({
            title: "حذف دسته‌بندی",
            text: "آیا از حذف اطمینان دارید؟",
            confirmText: "بله",
            cancelText: "خیر",
        });
        if (!ok) return;

        try {
            const res = await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
            if (res.ok) {
                onDelete(id);
                notify.success("حذف شد");
            }
        } catch {
            notify.error("خطا در ارتباط با سرور");
        }
    };

    const toggleActive = async (cat) => {
        const newActive = !cat.isActive;
        const updates = [];

        // خود دسته
        updates.push({ id: cat._id, isActive: newActive });

        // اگر در حال غیرفعال کردن است، همهٔ زیردسته‌ها را هم غیرفعال کن
        if (newActive === false) {
            const descendantIds = getDescendantIds(cat._id, categories);
            descendantIds.forEach((childId) => {
                updates.push({ id: childId, isActive: false });
            });
        }

        try {
            // ارسال هم‌زمان به سرور برای همهٔ موارد
            await Promise.all(
                updates.map((update) => {
                    const originalCat = categoryMap[update.id];
                    if (!originalCat) return Promise.resolve();
                    return fetch("/api/categories", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            id: originalCat._id,
                            title: originalCat.title,
                            slug: originalCat.slug,
                            description: originalCat.description,
                            icon: originalCat.icon,
                            parent: getParentId(originalCat.parent) || null,
                            isActive: update.isActive,
                        }),
                    });
                })
            );

            // به‌روزرسانی state محلی
            updates.forEach((update) => {
                const originalCat = categoryMap[update.id];
                if (originalCat) {
                    onEdit({ ...originalCat, isActive: update.isActive });
                }
            });
        } catch {
            notify.error("خطا در ارتباط با سرور");
        }
    };

    return (
        <>
            <h1 className={`${styles.title} ${mobile.heading}`}>
                <span>لیست دسته‌بندی ‌ها</span>
            </h1>
            <div className={`${styles.table_container} ${mobile.stack}`}>
                {displayCategories.length === 0 ? (
                    <p className={`${styles.empty} ${mobile.empty}`}>دسته‌بندی‌ای وجود ندارد</p>
                ) : (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>شناسه</th>
                                <th>آیکون</th>
                                <th>نام</th>
                                <th>اسلاگ</th>
                                <th>توضیحات</th>
                                <th>وضعیت</th>
                                <th>ویرایش</th>
                                <th>حذف</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayCategories.map((cat, i) =>
                                editingId === cat._id ? (
                                    <tr key={cat._id} style={{ background: "#fffbf0" }}>
                                        <td data-label="شناسه">{i + 1}</td>
                                        <td data-label="آیکون">
                                            <PanelSelect
                                                compact
                                                aria-label="آیکون دسته‌بندی"
                                                value={editData.icon || ""}
                                                onChange={(next) => setEditData((p) => ({ ...p, icon: next }))}
                                                options={ICON_OPTIONS}
                                            />
                                        </td>
                                        <td data-label="نام">
                                            <input
                                                className={styles.edit_input}
                                                value={editData.title}
                                                onChange={(e) => setEditData((p) => ({ ...p, title: e.target.value }))}
                                            />
                                        </td>
                                        <td data-label="اسلاگ">
                                            <input
                                                className={styles.edit_input}
                                                value={editData.slug}
                                                onChange={(e) => setEditData((p) => ({ ...p, slug: e.target.value }))}
                                                dir="ltr"
                                            />
                                        </td>
                                        <td data-label="توضیحات">
                                            <input
                                                className={styles.edit_input}
                                                value={editData.description}
                                                onChange={(e) => setEditData((p) => ({ ...p, description: e.target.value }))}
                                            />
                                        </td>
                                        <td data-label="وضعیت">—</td>
                                        <td data-label="ذخیره">
                                            <button className={styles.edit_btn} onClick={saveEdit} style={{ marginBottom: "4px" }}>
                                                ذخیره
                                            </button>
                                            <button className={styles.btn} onClick={() => setEditingId(null)}>
                                                انصراف
                                            </button>
                                        </td>
                                    </tr>
                                ) : (
                                    <tr key={cat._id}>
                                        <td data-label="شناسه">{i + 1}</td>
                                        <td data-label="آیکون">
                                            <CategoryIcon icon={cat.icon} size="1.4rem" />
                                        </td>
                                        <td data-label="نام" style={{ textAlign: "right", paddingRight: `${cat.level * 20 + 10}px` }}>
                                            <strong>{cat.title}</strong>
                                            {cat.level > 0 && <span style={{ fontSize: "11px", color: "#888" }}> (زیردسته)</span>}
                                        </td>
                                        <td data-label="اسلاگ" dir="ltr" style={{ fontSize: "12px", color: "#555" }}>{cat.slug}</td>
                                        <td data-label="توضیحات" style={{ fontSize: "12px", color: "#777", maxWidth: "180px" }}>
                                            {cat.description || "—"}
                                        </td>
                                        <td data-label="وضعیت">
                                            <button
                                                onClick={() => toggleActive(cat)}
                                                className={cat.isActive ? styles.toggle_on : styles.toggle_off}
                                            >
                                                <span className={styles.toggle_circle}></span>
                                            </button>
                                        </td>
                                        <td data-label="ویرایش">
                                            <button className={styles.edit_btn} onClick={() => startEdit(cat)}>
                                                ویرایش
                                            </button>
                                        </td>
                                        <td data-label="حذف">
                                            <button className={styles.delete_btn} onClick={() => deleteCategory(cat._id)}>
                                                حذف
                                            </button>
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}