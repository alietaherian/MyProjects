"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { notify } from "@/lib/client/notify";
import styles from "@/styles/orderSuccess.module.css";

export default function CallbackPage() {
  const searchParams = useSearchParams();
  const isProcessing = useRef(false);

  useEffect(() => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    const authority = searchParams.get("Authority");
    const status = searchParams.get("Status");

    const run = async () => {
      if (!authority) {
        notify.error("اطلاعات پرداخت ناقص است");
        window.location.href = "/cart";
        return;
      }

      if (status !== "OK") {
        await fetch("/api/checkout/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ authority }),
        }).catch(() => {});
        notify.error("پرداخت لغو شد یا با خطا مواجه شد");
        window.location.href = "/cart";
        return;
      }

      try {
        const res = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ authority }),
        });
        const data = await res.json();

        if (data.status === "paid") {
          localStorage.removeItem("cart");
          window.dispatchEvent(new CustomEvent("cart-updated"));
          window.location.href = `/checkout/success?authority=${encodeURIComponent(authority)}`;
          return;
        }

        const invoiceRes = await fetch(
          `/api/checkout/invoice?authority=${encodeURIComponent(authority)}`
        );
        if (invoiceRes.ok) {
          localStorage.removeItem("cart");
          window.dispatchEvent(new CustomEvent("cart-updated"));
          window.location.href = `/checkout/success?authority=${encodeURIComponent(authority)}`;
          return;
        }

        notify.error(data.message || "پرداخت ناموفق بود");
        window.location.href = "/cart";
      } catch {
        notify.error("خطا در برقراری ارتباط");
        window.location.href = "/cart";
      }
    };

    run();
  }, [searchParams]);

  return (
    <div className={styles.page}>
      <div className={styles.empty}>
        <h1>در حال بررسی پرداخت</h1>
        <p>لطفاً این صفحه را نبندید؛ وضعیت تراکنش در حال تأیید است.</p>
      </div>
    </div>
  );
}
