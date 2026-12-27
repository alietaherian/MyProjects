"use client";
import React, { useState } from "react";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { notify, confirmDialog } from "@/lib/client/notify";
import ProductDetailModal from "./productDetailModal";
import { faNum } from "@/lib/format/faNumber";

export default function Table({ products, title, onUpdate, onDelete }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openDetails = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setModalOpen(false);
  };

  const handleUpdate = (updatedProduct) => {
    onUpdate(updatedProduct);
  };

  const handleDelete = async (product) => {
    const ok = await confirmDialog({
      title: "حذف محصول",
      text: `آیا از حذف «${product.name}» اطمینان دارید؟`,
      confirmText: "بله",
      cancelText: "خیر",
    });

    if (!ok) return;

    try {
      const res = await fetch(`/api/products?id=${product._id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        onDelete(product._id);
        notify.success("محصول حذف شد");
      } else {
        const data = await res.json().catch(() => ({}));
        notify.error(data.message || "مشکلی در حذف پیش آمد");
      }
    } catch {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  return (
    <div>
      <div>
        <h1 className={`${styles.title} ${mobile.heading}`}>
          <span>{title}</span>
        </h1>
      </div>
      <div className={`${styles.table_container} ${mobile.stack}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>شناسه</th>
              <th>تصویر</th>
              <th>نام</th>
              <th>دسته‌بندی</th>
              <th>قیمت (تومان)</th>
              <th>امتیاز</th>
              <th>موجودی</th>
              <th>مشاهده جزئیات</th>
              <th>حذف</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={product._id}>
                <td data-label="شناسه">{faNum(index + 1)}</td>
                <td data-label="تصویر">
                  <img
                    src={product.img || "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png"}
                    alt={product.name}
                    className={styles.productImg}
                  />
                </td>
                <td data-label="نام">{product.name}</td>
                <td data-label="دسته‌بندی">
                  {product.category?.title || product.category || "—"}
                </td>
                <td data-label="قیمت">{faNum(product.price)}</td>
                <td data-label="امتیاز">{faNum(product.score)}</td>
                <td data-label="موجودی">{faNum(product.stock ?? 0)}</td>
                <td data-label="جزئیات">
                  <button
                    type="button"
                    className={styles.edit_btn}
                    onClick={() => openDetails(product)}
                  >
                    مشاهده جزئیات
                  </button>
                </td>
                <td data-label="حذف">
                  <button
                    type="button"
                    className={styles.delete_btn}
                    onClick={() => handleDelete(product)}
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={closeModal}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
}