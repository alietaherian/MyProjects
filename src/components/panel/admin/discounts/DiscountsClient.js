"use client";
import { useState } from "react";
import AddDiscount from "./AddDiscount";
import Table from "./Table";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";

export default function DiscountsClient({ initialDiscounts }) {
    const [discounts, setDiscounts] = useState(initialDiscounts);

    const handleDiscountAdded = (newDiscount) => {
        setDiscounts((prev) => [newDiscount, ...prev]);
    };

    return (
        <>
            <AddDiscount onDiscountAdded={handleDiscountAdded} />
            {discounts.length === 0 ? (
                <p className={`${styles.empty} ${mobile.empty}`}>کد تخفیفی وجود ندارد</p>
            ) : (
                <Table discounts={discounts} title="لیست تخفیفات" />
            )}
        </>
    );
}