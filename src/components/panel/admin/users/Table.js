"use client";
import React, { useState } from "react";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { notify, confirmDialog } from "@/lib/client/notify";
import { useRouter } from "next/navigation";
import { validateEmail, validatePhone } from "@/lib/auth/auth";
import EditUserModal from "@/components/panel/admin/users/EditUserModal";
import { faNum } from "@/lib/format/faNumber";

export default function DataTable({ users: initialUsers, title }) {
  const [users, setUsers] = useState(initialUsers);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();

  // مدیریت Modal 
  const openEditModal = (user) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  const closeEditModal = () => {
    setSelectedUser(null);
    setModalOpen(false);
  };

  const handleUserUpdate = (updatedUser) => {
    setUsers((prev) =>
      prev.map((user) => (user._id === updatedUser._id ? updatedUser : user))
    );
  };


  const changeRole = async (userID) => {
    if (!userID) {
      return notify.error("شناسه کاربر معتبر نیست");
    }

    try {
      const res = await fetch("/api/p-admin/user/role", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userID }),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (jsonError) {
        return notify.error("پاسخ سرور نامعتبر است");
      }

      if (res.ok) {
        setUsers((prev) =>
          prev.map((user) =>
            user._id === userID ? { ...user, role: data.user.role } : user
          )
        );
        notify.success(data.message || "نقش کاربر تغییر کرد");
      } else {
        notify.error(data.message || "عملیات با خطا مواجه شد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  const removeUser = async (userID) => {
    if (!userID) {
      return notify.error("شناسه کاربر معتبر نیست");
    }

    const ok = await confirmDialog({
      title: "حذف کاربر",
      text: "آیا از حذف کاربر اطمینان دارید؟",
      confirmText: "بله",
      cancelText: "خیر",
    });

    if (!ok) return;
    try {
      const res = await fetch("/api/p-admin/user/edit-delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userID }),
        credentials: "include",
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (jsonError) {
        return notify.error("پاسخ سرور نامعتبر است");
      }

      if (res.ok) {
        setUsers((prev) => prev.filter((user) => user._id !== userID));
        notify.success("کاربر با موفقیت حذف شد");
      } else {
        notify.error(data.message || "عملیات با خطا مواجه شد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  const banUser = async (userEmail, userPhone) => {
    if ((!userEmail || !userEmail.trim()) && (!userPhone || !userPhone.trim())) {
      return notify.error("حداقل ایمیل یا شماره تماس را وارد کنید");
    }

    if (userEmail && !validateEmail(userEmail)) {
      return notify.error("ایمیل معتبر نیست");
    }

    if (userPhone && !validatePhone(userPhone)) {
      return notify.error("شماره تماس معتبر نیست");
    }

    const ok = await confirmDialog({
      title: "بن کاربر",
      text: "آیا از بن این کاربر اطمینان دارید؟",
      confirmText: "آره",
      cancelText: "نه",
    });

    if (!ok) return;
    try {
      const res = await fetch("/api/p-admin/user/ban", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, phone: userPhone }),
      });

      const data = await res.json();

      if (res.ok) {
        notify.success("کاربر با موفقیت بن شد");
        router.refresh();
      } else {
        notify.error(data.message || "عملیات با خطا مواجه شد");
      }
    } catch (err) {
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
              <th>نام و نام خانوادگی</th>
              <th>ایمیل</th>
              <th>نقش</th>
              <th>ویرایش</th>
              <th>تغییر سطح</th>
              <th>حذف</th>
              <th>بن</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user._id}>
                <td data-label="شناسه">{faNum(index + 1)}</td>
                <td data-label="نام">{user.name}</td>
                <td data-label="ایمیل">{user.email || "ایمیل یافت نشد"}</td>
                <td data-label="نقش">{user.role === "USER" ? "کاربر عادی" : "مدیر"}</td>
                <td data-label="ویرایش">
                  <button
                    type="button"
                    className={styles.edit_btn}
                    onClick={() => openEditModal(user)}
                  >
                    ویرایش
                  </button>
                </td>
                <td data-label="سطح">
                  <button
                    type="button"
                    className={styles.edit_btn}
                    onClick={() => changeRole(user._id)}
                  >
                    تغییر نقش
                  </button>
                </td>
                <td data-label="حذف">
                  <button
                    type="button"
                    className={styles.delete_btn}
                    onClick={() => removeUser(user._id)}
                  >
                    حذف
                  </button>
                </td>
                <td data-label="بن">
                  <button
                    type="button"
                    onClick={() => banUser(user.email, user.phone)}
                    className={styles.delete_btn}
                  >
                    بن
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal ویرایش کاربر */}
      {modalOpen && (
        <EditUserModal
          user={selectedUser}
          onClose={closeEditModal}
          onUpdate={handleUserUpdate}
        />
      )}
    </div>
  );
}