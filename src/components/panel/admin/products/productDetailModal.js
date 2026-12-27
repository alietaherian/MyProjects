"use client";
import React, { useEffect, useState } from "react";
import styles from "./productDetailModal.module.css";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import { FiCheck } from "react-icons/fi";
import NumberStepper from "@/components/ui/form/NumberStepper";
import ImagePicker from "@/components/ui/form/ImagePicker";
import { faNum } from "@/lib/format/faNumber";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import PanelSelect from "@/components/ui/form/PanelSelect";
import { flattenCategoryOptions } from "@/lib/catalog/categoryOptions";

export default function ProductDetailModal({ product, onClose, onUpdate }) {
    const [editMode, setEditMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});

    const [form, setForm] = useState({
        name: product.name || "",
        price: product.price || "",
        shortDescription: product.shortDescription || "",
        longDescription: product.longDescription || "",
        weight: product.weight || "",
        suitableFor: product.suitableFor || "",
        smell: product.smell || "",
        tags: (product.tags || []).join("، "),
        category: product.category?._id || product.category || "",
        img: null,
        stock: product.stock ?? 0,
        discount: product.discount ?? 0,
    });

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch("/api/categories");
                if (res.ok) {
                    const data = await res.json();
                    const normalized = data.map((cat) => ({
                        ...cat,
                        _id: String(cat._id),
                        parent: cat.parent ? String(cat.parent._id || cat.parent) : null,
                    }));
                    setCategories(normalized);
                }
            } catch { }
        };
        fetchCategories();
    }, []);

    const getParentId = (parent) => (parent ? String(parent) : null);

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

    const categoryTree = buildTree(categories.filter((c) => c.isActive));
    const categoryOptions = [
        { value: "", label: "بدون دسته‌بندی" },
        ...flattenCategoryOptions(categoryTree),
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const saveEdit = async () => {
        const nextErrors = {};
        if (!form.name.trim()) nextErrors.name = "نام محصول الزامی است";
        if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) {
            nextErrors.price = "قیمت نامعتبر است";
        }
        if (!form.shortDescription.trim()) nextErrors.shortDescription = "توضیحات کوتاه الزامی است";
        if (!form.longDescription.trim()) nextErrors.longDescription = "توضیحات بلند الزامی است";
        if (!form.weight || isNaN(Number(form.weight)) || Number(form.weight) <= 0) {
            nextErrors.weight = "وزن نامعتبر است";
        }
        if (!form.suitableFor.trim()) nextErrors.suitableFor = "مناسب برای الزامی است";
        if (!form.smell.trim()) nextErrors.smell = "میزان بو الزامی است";
        if (!form.tags.trim()) nextErrors.tags = "حداقل یک تگ وارد کنید";
        const stockNum = Number(form.stock);
        if (isNaN(stockNum) || stockNum < 0) nextErrors.stock = "موجودی باید عددی نامنفی باشد";
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;

        const formData = new FormData();
        formData.append("id", product._id);
        formData.append("name", form.name.trim());
        formData.append("price", form.price);
        formData.append("shortDescription", form.shortDescription.trim());
        formData.append("longDescription", form.longDescription.trim());
        formData.append("weight", form.weight);
        formData.append("suitableFor", form.suitableFor.trim());
        formData.append("smell", form.smell.trim());
        formData.append("tags", JSON.stringify(form.tags.split("،").map((t) => t.trim())));
        formData.append("stock", form.stock);
        formData.append("discount", form.discount || 0);
        if (form.category) formData.append("category", form.category);
        if (form.img) formData.append("img", form.img);

        setLoading(true);
        try {
            const res = await fetch("/api/products", {
                method: "PUT",
                body: formData,
            });
            const data = await res.json();

            if (res.ok) {
                onUpdate(data.product);
                setSuccess(true);
            } else {
                notify.error(data.message || "خطایی در ویرایش رخ داد");
            }
        } catch {
            notify.error("خطا در ارتباط با سرور");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.overlay} onClick={success ? undefined : onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h2>{product.name}</h2>

                {success ? (
                    <div className={styles.successMessage}>
                        <FiCheck className={styles.checkIcon} />
                        <p>محصول با موفقیت ویرایش شد</p>
                        <div className={styles.actions}>
                            <button type="button" onClick={onClose}>بستن</button>
                        </div>
                    </div>
                ) : (
                    <>
                        {!editMode ? (
                            <>
                                <div className={styles.productImage}>
                                    <img
                                        src={product.img || "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png"}
                                        alt={product.name}
                                    />
                                </div>

                                <div className={styles.infoGrid}>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>دسته‌بندی</span>
                                        <span className={styles.value}>
                                            {product.category?.title || product.category || "—"}
                                        </span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>قیمت</span>
                                        <span className={styles.value}>{faNum(product.price)} تومان</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>تخفیف</span>
                                        <span className={styles.value}>{faNum(product.discount || 0)}٪</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>وزن</span>
                                        <span className={styles.value}>{faNum(product.weight)} گرم</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>موجودی</span>
                                        <span className={styles.value}>{faNum(product.stock ?? 0)} عدد</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>مناسب برای</span>
                                        <span className={styles.value}>{product.suitableFor}</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>میزان بو</span>
                                        <span className={styles.value}>{product.smell}</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>امتیاز</span>
                                        <span className={styles.value}>{faNum(product.score)}</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>تگ‌ ها</span>
                                        <span className={styles.value}>{product.tags?.join("، ") || "—"}</span>
                                    </div>
                                </div>

                                <div className={styles.description}>
                                    <span className={styles.label}>توضیحات کوتاه</span>
                                    <p>{product.shortDescription}</p>
                                </div>
                                <div className={styles.description}>
                                    <span className={styles.label}>توضیحات بلند</span>
                                    <p>{product.longDescription}</p>
                                </div>
                            </>
                        ) : (
                            <form className={styles.form}>
                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>نام محصول</label>
                                        <input name="name" value={form.name} onChange={handleChange} />
                                        <FieldError>{errors.name}</FieldError>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>قیمت (تومان)</label>
                                        <input name="price" value={form.price} onChange={handleChange} />
                                        <FieldError>{errors.price}</FieldError>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>تخفیف (درصد)</label>
                                        <NumberStepper
                                            name="discount"
                                            min={0}
                                            max={100}
                                            value={form.discount}
                                            onChange={(value) =>
                                                setForm((prev) => ({ ...prev, discount: value }))
                                            }
                                        />
                                    </div>
                                </div>
                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>موجودی انبار</label>
                                        <NumberStepper
                                            name="stock"
                                            min={0}
                                            value={form.stock}
                                            onChange={(value) =>
                                                setForm((prev) => ({ ...prev, stock: value }))
                                            }
                                        />
                                        <FieldError>{errors.stock}</FieldError>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>توضیحات کوتاه</label>
                                        <input name="shortDescription" value={form.shortDescription} onChange={handleChange} />
                                        <FieldError>{errors.shortDescription}</FieldError>
                                    </div>
                                </div>
                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>توضیحات بلند</label>
                                        <input name="longDescription" value={form.longDescription} onChange={handleChange} />
                                        <FieldError>{errors.longDescription}</FieldError>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>وزن (گرم)</label>
                                        <input name="weight" value={form.weight} onChange={handleChange} />
                                        <FieldError>{errors.weight}</FieldError>
                                    </div>
                                </div>
                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>مناسب برای</label>
                                        <input name="suitableFor" value={form.suitableFor} onChange={handleChange} />
                                        <FieldError>{errors.suitableFor}</FieldError>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>میزان بو</label>
                                        <input name="smell" value={form.smell} onChange={handleChange} />
                                        <FieldError>{errors.smell}</FieldError>
                                    </div>
                                </div>
                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>تگ‌ ها</label>
                                        <input name="tags" value={form.tags} onChange={handleChange} />
                                        <FieldError>{errors.tags}</FieldError>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>دسته‌بندی</label>
                                        <PanelSelect
                                            aria-label="دسته‌بندی محصول"
                                            value={form.category}
                                            onChange={(next) =>
                                                setForm((prev) => ({ ...prev, category: next }))
                                            }
                                            options={categoryOptions}
                                        />
                                    </div>
                                </div>
                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>تصویر محصول</label>
                                        <ImagePicker
                                            id="productImageEdit"
                                            file={form.img}
                                            currentSrc={product.img}
                                            onChange={(nextFile) =>
                                                setForm((prev) => ({ ...prev, img: nextFile }))
                                            }
                                        />
                                    </div>
                                </div>
                            </form>
                        )}

                        <div className={styles.actions}>
                            {editMode ? (
                                <>
                                    <button onClick={saveEdit} disabled={loading} aria-busy={loading}>
                                        {loading ? <ButtonDots /> : "ذخیره"}
                                    </button>
                                    <button onClick={() => setEditMode(false)}>انصراف</button>
                                </>
                            ) : (
                                <>
                                    <button onClick={() => setEditMode(true)}>ویرایش</button>
                                    <button onClick={onClose}>بستن</button>
                                </>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}