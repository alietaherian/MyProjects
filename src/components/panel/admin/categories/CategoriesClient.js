"use client";
import { useState } from "react";
import AddCategory from "./AddCategory";
import CategoriesTable from "./Table";

export default function CategoriesClient({ initialCategories }) {
    const [categories, setCategories] = useState(initialCategories);

    const handleAdd = (newCat) => {
        setCategories((prev) => [newCat, ...prev]);
    };

    const handleEdit = (updatedCat) => {
        setCategories((prev) =>
            prev.map((cat) => (cat._id === updatedCat._id ? updatedCat : cat))
        );
    };

    const handleDelete = (id) => {
        setCategories((prev) => prev.filter((cat) => cat._id !== id));
    };

    return (
        <div>
            <AddCategory onAdd={handleAdd} />
            <CategoriesTable
                categories={categories}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </div>
    );
}                                                                                                                                                                                                                                                                                                                                                                                