"use client";
import { useEffect, useState } from "react";
import Articles from "./Articles";

export default function ArticlesLoader({ variant = "shop" }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let active = true;
    fetch("/api/articles")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setItems(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return <Articles variant={variant} items={items} />;
}
