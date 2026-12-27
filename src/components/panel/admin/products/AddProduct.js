"use client";
import React, { useEffect, useState } from "react";
import NumberStepper from "@/components/ui/form/NumberStepper";
import ImagePicker from "@/components/ui/form/ImagePicker";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import PanelSelect from "@/components/ui/form/PanelSelect";
import { flattenCategoryOptions } from "@/lib/catalog/categoryOptions";

function AddProduct({ onProductAdded }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [weight, setWeight] = useState("");
  const [suitableFor, setSuitableFor] = useState("");
  const [smell, setSmell] = useState("");
  const [tags, setTags] = useState("");
  const [category, setCategory] = useState("");
  const [img, setImg] = useState(null);
  const [stock, setStock] = useState("");
  const [discount, setDiscount] = useState("0");
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch {}
    };
    fetchCategories();
  }, []);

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

  const categoryTree = buildTree(categories.filter((c) => c.isActive));
  const categoryOptions = [
    { value: "", label: "بدون دسته‌بندی" },
    ...flattenCategoryOptions(categoryTree),
  ];

  const addProduct = async () => {
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "نام محصول را وارد کنید";
    if (!price.trim()) nextErrors.price = "مبلغ محصول را وارد کنید";
    const priceNum = Number(price);
    if (price.trim() && (isNaN(priceNum) || priceNum <= 0)) nextErrors.price = "مبلغ باید عدد مثبت باشد";
    if (!shortDescription.trim()) nextErrors.shortDescription = "توضیحات کوتاه را وارد کنید";
    if (!longDescription.trim()) nextErrors.longDescription = "توضیحات بلند را وارد کنید";
    if (!weight.trim()) nextErrors.weight = "وزن محصول را وارد کنید";
    const weightNum = Number(weight);
    if (weight.trim() && (isNaN(weightNum) || weightNum <= 0)) nextErrors.weight = "وزن باید عدد مثبت باشد";
    if (!suitableFor.trim()) nextErrors.suitableFor = "مشخص کنید برای چه کسانی مناسب است";
    if (!smell.trim()) nextErrors.smell = "میزان بو را وارد کنید";
    if (!tags.trim()) nextErrors.tags = "حداقل یک تگ وارد کنید";
    if (!img) nextErrors.img = "تصویر محصول را انتخاب کنید";
    else {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(img.type)) nextErrors.img = "فرمت تصویر مجاز نیست (jpg, png, webp)";
      else if (img.size > 6 * 1024 * 1024) nextErrors.img = "حجم تصویر نباید بیشتر از ۶ مگابایت باشد";
    }
    if (!stock.trim()) nextErrors.stock = "موجودی انبار را وارد کنید";
    const stockNum = Number(stock);
    if (stock.trim() && (isNaN(stockNum) || stockNum < 0)) nextErrors.stock = "موجودی باید عددی نامنفی باشد";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const formData = new FormData();
    formData.append("name", name);
    formData.append("price", price);
    formData.append("shortDescription", shortDescription);
    formData.append("longDescription", longDescription);
    formData.append("weight", weight);
    formData.append("suitableFor", suitableFor);
    formData.append("smell", smell);
    formData.append("tags", JSON.stringify(tags.split("،")));
    formData.append("img", img);
    formData.append("stock", stock);
    formData.append("discount", discount || "0");
    if (category) formData.append("category", category);

    setLoading(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        notify.success("محصول با موفقیت ایجاد شد");
        setName("");
        setPrice("");
        setShortDescription("");
        setLongDescription("");
        setWeight("");
        setSuitableFor("");
        setSmell("");
        setTags("");
        setCategory("");
        setImg(null);
        setStock("");
        setDiscount("0");
        if (onProductAdded && data.data) {
          onProductAdded(data.data);
        }
      } else {
        const errorData = await res.json().catch(() => ({ message: "خطایی رخ داد" }));
        notify.error(errorData.message || "مشکلی در ایجاد محصول پیش آمد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`${styles.discount} ${mobile.form}`}>
      <p>افزودن محصول جدید</p>
      <div className={`${styles.discount_main} ${mobile.formGrid}`}>
        <div>
          <label>نام محصول</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="لطفا نام محصول را وارد کنید" type="text" />
          <FieldError>{errors.name}</FieldError>
        </div>
        <div>
          <label>مبلغ محصول</label>
          <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="لطفا مبلغ محصول را وارد کنید" type="text" />
          <FieldError>{errors.price}</FieldError>
        </div>
        <div>
          <label>توضیحات کوتاه</label>
          <input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="توضیحات کوتاه محصول" type="text" />
          <FieldError>{errors.shortDescription}</FieldError>
        </div>
        <div>
          <label>توضیحات بلند</label>
          <textarea
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            placeholder="توضیحات بلند و کامل محصول را وارد کنید"
            rows={5}
            className={styles.textarea}
          />
          <FieldError>{errors.longDescription}</FieldError>
        </div>
        <div>
          <label>وزن</label>
          <input value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="وزن محصول" type="text" />
          <FieldError>{errors.weight}</FieldError>
        </div>
        <div>
          <label>مناسب برای:</label>
          <input value={suitableFor} onChange={(e) => setSuitableFor(e.target.value)} placeholder="مناسب برای ..." type="text" />
          <FieldError>{errors.suitableFor}</FieldError>
        </div>
        <div>
          <label>میزان بو</label>
          <input value={smell} onChange={(e) => setSmell(e.target.value)} placeholder="میزان بو" type="text" />
          <FieldError>{errors.smell}</FieldError>
        </div>
        <div>
          <label>تگ های محصول</label>
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="مثال: قهوه,قهوه ترک, قهوه اسپرسو" type="text" />
          <FieldError>{errors.tags}</FieldError>
        </div>

        <div>
          <label>دسته‌بندی</label>
          <PanelSelect
            aria-label="دسته‌بندی محصول"
            value={category}
            onChange={setCategory}
            options={categoryOptions}
          />
        </div>

        <div>
          <label>موجودی انبار</label>
          <NumberStepper
            value={stock}
            min={0}
            placeholder="مثلا ۱۰۰"
            onChange={setStock}
          />
          <FieldError>{errors.stock}</FieldError>
        </div>
        <div>
          <label>تخفیف (درصد)</label>
          <NumberStepper
            value={discount}
            min={0}
            max={100}
            placeholder="۰ تا ۱۰۰"
            onChange={setDiscount}
          />
        </div>

        <div className={styles.image_field}>
          <label>تصویر محصول</label>
          <ImagePicker
            id="productImage"
            file={img}
            onChange={setImg}
          />
          <FieldError>{errors.img}</FieldError>
        </div>
        
      </div>
      <button onClick={addProduct} disabled={loading} aria-busy={loading}>
        {loading ? <ButtonDots /> : "افزودن"}
      </button>
    </section>
  );
}

export default AddProduct;