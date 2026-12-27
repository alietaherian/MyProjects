"use client";
import React, { useState } from "react";
import styles from "@/styles/p-user/tickets.module.css";
import Link from "next/link";
import Ticket from "./Ticket";
import PanelSelect from "@/components/ui/form/PanelSelect";

const KIND_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "sent", label: "فرستاده شده" },
  { value: "received", label: "دریافتی" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "open", label: "باز" },
  { value: "closed", label: "بسته" },
  { value: "answered", label: "پاسخ داده شده" },
  { value: "done", label: "پایان یافته" },
];

const SORT_OPTIONS = [
  { value: "reply", label: "تاریخ پاسخ" },
  { value: "created", label: "تاریخ ایجاد" },
];

function Tickets({ tickets }) {
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("reply");

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>
        <span>همه تیکت‌ها</span>
        <Link href="/p-user/tickets/sendTicket">ارسال تیکت جدید</Link>
      </h1>

      <div className={styles.content}>
        <div className={styles.group}>
          <label>نوع تیکت را انتخاب کنید:</label>
          <PanelSelect
            aria-label="نوع تیکت"
            value={kind}
            onChange={setKind}
            options={KIND_OPTIONS}
          />
        </div>
        <div className={styles.group}>
          <label>وضعیت تیکت را انتخاب کنید:</label>
          <PanelSelect
            aria-label="وضعیت تیکت"
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS}
          />
        </div>
        <div className={styles.group}>
          <label>مرتب‌سازی را انتخاب کنید:</label>
          <PanelSelect
            aria-label="مرتب‌سازی"
            value={sort}
            onChange={setSort}
            options={SORT_OPTIONS}
          />
        </div>
        <div className={styles.group}>
          <button type="button" className={styles.apply}>
            اعمال
          </button>
        </div>
      </div>

      <div className={styles.list}>
        {tickets.map((ticket) => (
          <Ticket key={ticket._id} {...ticket} />
        ))}
      </div>

      {tickets.length === 0 && (
        <div className={styles.empty}>
          <p>تیکتی وجود ندارد</p>
        </div>
      )}
    </main>
  );
}

export default Tickets;
