"use client";
import { useEffect, useRef, useState } from "react";
import { TbPhotoPlus, TbTrash } from "react-icons/tb";
import styles from "./imagePicker.module.css";

const ImagePicker = ({
  id = "productImage",
  file,
  currentSrc,
  onChange,
  accept = "image/jpeg,image/png,image/webp",
}) => {
  const [preview, setPreview] = useState(currentSrc || "");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!file) {
      setPreview(currentSrc || "");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, currentSrc]);

  const clear = () => {
    if (inputRef.current) inputRef.current.value = "";
    onChange(null);
  };

  return (
    <div className={styles.picker}>
      <div className={`${styles.preview} ${preview ? styles.has_image : ""}`}>
        {preview ? (
          <img src={preview} alt="پیش‌نمایش تصویر محصول" />
        ) : (
          <span>
            <TbPhotoPlus />
            پیش‌نمایش تصویر
          </span>
        )}
      </div>
      <div className={styles.meta}>
        <div className={styles.actions}>
          <label htmlFor={id} className={styles.choose}>
            {preview ? "تغییر تصویر" : "انتخاب تصویر"}
          </label>
          {file && (
            <button type="button" className={styles.remove} onClick={clear}>
              <TbTrash />
              حذف
            </button>
          )}
        </div>
        <input
          id={id}
          ref={inputRef}
          type="file"
          accept={accept}
          className={styles.hidden}
          onChange={(e) => onChange(e.target.files?.[0] || null)}
        />
        <p className={styles.name}>
          {file?.name || (currentSrc && !file ? "تصویر فعلی محصول" : "هیچ فایلی انتخاب نشده")}
        </p>
        <p className={styles.hint}>JPG، PNG یا WEBP — حداکثر ۶ مگابایت</p>
      </div>
    </div>
  );
};

export default ImagePicker;
