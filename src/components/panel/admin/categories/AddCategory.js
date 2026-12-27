"use client";
import { useEffect, useState } from "react";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import PanelSelect from "@/components/ui/form/PanelSelect";

const iconOptions = [
    { value: "", label: "بدون آیکون" },
    { value: "coffee", label: "قهوه" },
    { value: "espresso", label: "اسپرسو" },
    { value: "turkish", label: "قهوه ترک" },
    { value: "french", label: "فرانسه" },
    { value: "capsule", label: "کپسول" },
    { value: "instant", label: "فوری" },
    { value: "cappuccino", label: "کاپوچینو" },
];

export default function AddCategory({ onAdd }) {
    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [description, setDescription] = useState("");
    const [icon, setIcon] = useState("");
    const [parent, setParent] = useState("");
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch("/api/categories");
                if (res.ok) {
                    const data = await res.json();
                    setCategories(data);
                }
            } catch { }
        };
        fetchCategories();
    }, []);

    const autoSlug = (val) => {
        setTitle(val);
        const generated = val
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-]/g, "");
        if (generated) {
            setSlug(generated);       // فقط اگر اسلاگ انگلیسی تولید شد
        } else {
            setSlug("");              // اگر عنوان فارسی است، اسلاگ را خالی نگذار
        }
    };

    // ساخت درخت برای انتخاب والد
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
            if (node.isActive) {
                result.push({
                    ...node,
                    level,
                    label: `${"─".repeat(level)} ${node.title}`,
                });
                if (node.children && node.children.length) {
                    result = result.concat(flattenTree(node.children, level + 1));
                }
            }
        });
        return result;
    };

    const flatCategories = flattenTree(buildTree(categories));

    const addCategory = async () => {
        const nextErrors = {};
        if (!title.trim()) nextErrors.title = "نام الزامی است";
        if (!slug.trim()) nextErrors.slug = "اسلاگ الزامی است (فقط حروف انگلیسی و خط تیره)";
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;

        setLoading(true);
        try {
            const res = await fetch("/api/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title,
                    slug: slug.trim().toLowerCase().replace(/\s+/g, "-"),
                    description,
                    icon: icon || "",
                    parent: parent || null,
                }),
            });
            const data = await res.json();

            if (res.ok) {
                onAdd(data);
                setTitle("");
                setSlug("");
                setDescription("");
                setIcon("");
                setParent("");
                notify.success("دسته‌بندی اضافه شد");
            } else {
                notify.error(data.message);
            }
        } catch {
            notify.error("خطا در ارتباط با سرور");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <h1 className={`${styles.title} ${mobile.heading}`}>
                <span>افزودن دسته‌بندی</span>
            </h1>
            <div className={`${styles.table_container} ${mobile.form}`}>
                <div className={styles.add_form}>
                    <div className={`${styles.form_row} ${mobile.formRow}`}>
                        <div className={styles.form_group}>
                            <label>نام دسته‌بندی</label>
                            <input
                                className={styles.form_input}
                                value={title}
                                onChange={(e) => autoSlug(e.target.value)}
                                placeholder="مثلاً: قهوه اسپرسو"
                                type="text"
                            />
                            <FieldError>{errors.title}</FieldError>
                        </div>
                        <div className={styles.form_group}>
                            <label>اسلاگ (آدرس URL)</label>
                            <input
                                className={styles.form_input}
                                value={slug}
                                onChange={(e) => setSlug(e.target.value)}
                                placeholder="coffee-espresso"
                                type="text"
                                dir="ltr"
                            />
                            <FieldError>{errors.slug}</FieldError>
                        </div>
                        <div className={styles.form_group}>
                            <label>آیکون</label>
                            <PanelSelect
                                aria-label="آیکون دسته‌بندی"
                                value={icon}
                                onChange={setIcon}
                                options={iconOptions}
                            />
                        </div>
                    </div>

                    <div className={`${styles.form_row} ${mobile.formRow}`}>
                        <div className={styles.form_group}>
                            <label>دسته‌بندی والد (اختیاری)</label>
                            <PanelSelect
                                aria-label="دسته‌بندی والد"
                                value={parent}
                                onChange={setParent}
                                options={[
                                    { value: "", label: "بدون والد (دستهٔ اصلی)" },
                                    ...flatCategories.map((cat) => ({
                                        value: cat._id,
                                        label: cat.label,
                                    })),
                                ]}
                            />
                        </div>
                        <div className={styles.form_group} style={{ flex: 2 }}>
                            <label>توضیحات (اختیاری)</label>
                            <input
                                className={styles.form_input}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="توضیح کوتاه درباره دسته‌بندی"
                                type="text"
                            />
                        </div>
                    </div>

                    <div className={`${styles.form_row} ${mobile.formRow}`}>
                        <div className={styles.form_group} style={{ maxWidth: "120px", justifyContent: "flex-end" }}>
                            <label style={{ opacity: 0 }}>_</label>
                            <button
                                className={styles.delete_btn}
                                onClick={addCategory}
                                disabled={loading}
                                aria-busy={loading}
                                style={{ background: "#000", height: "40px" }}
                            >
                                {loading ? <ButtonDots /> : "+ افزودن"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}