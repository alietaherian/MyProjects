"use client";
import { useState } from "react";
import AddProduct from "./AddProduct";
import Table from "./Table";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";

export default function ProductsClient({ initialProducts }) {
    const [products, setProducts] = useState(initialProducts);

    const handleProductAdded = (newProduct) => {
        setProducts((prev) => [newProduct, ...prev]);
    };

    const handleProductUpdated = (updatedProduct) => {
        setProducts((prev) =>
            prev.map((p) => (p._id === updatedProduct._id ? updatedProduct : p))
        );
    };

    const handleProductDeleted = (productId) => {
        setProducts((prev) => prev.filter((p) => p._id !== productId));
    };

    return (
        <>
            <AddProduct onProductAdded={handleProductAdded} />
            {products.length === 0 ? (
                <p className={`${styles.empty} ${mobile.empty}`}>محصولی وجود ندارد</p>
            ) : (
                <Table
                    products={products}
                    title="لیست محصولات"
                    onUpdate={handleProductUpdated}
                    onDelete={handleProductDeleted}
                />
            )}
        </>
    );
}