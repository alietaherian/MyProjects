import { faNum } from "@/lib/format/faNumber";
import styles from "./tabs.module.css";

const MoreInfoes = ({ product }) => {
  const rows = [
    { label: "نام محصول", value: product.name || "—" },
    {
      label: "دسته‌بندی",
      value: product.category?.title || "قهوه",
    },
    {
      label: "وزن بسته",
      value: product.weight ? `${faNum(product.weight)} گرم` : "—",
    },
    { label: "پروفایل عطر و طعم", value: product.smell || "—" },
    { label: "مناسب برای", value: product.suitableFor || "—" },
    {
      label: "موجودی انبار",
      value: product.stock > 0 ? `${faNum(product.stock)} بسته` : "ناموجود",
    },
    {
      label: "تخفیف",
      value: product.discount > 0 ? `٪${faNum(product.discount)}` : "بدون تخفیف",
    },
  ];

  if (product.tags?.length) {
    rows.push({ label: "برچسب‌ها", value: product.tags.join("، ") });
  }

  return (
    <div className={styles.info_list}>
      {rows.map((row) => (
        <div key={row.label} className={styles.info_row}>
          <span>{row.label}</span>
          <strong>{row.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default MoreInfoes;
