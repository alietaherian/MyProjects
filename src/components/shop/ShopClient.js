"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Product from "@/components/ui/product/Product";
import ShopExtras from "@/components/shop/ShopExtras";
import CategoryIcon from "@/components/ui/categoryicon/CategoryIcon";
import SiteLoader from "@/components/ui/loader/SiteLoader";
import { faNum } from "@/lib/format/faNumber";
import styles from "./shop.module.css";
import {
  TbAdjustmentsHorizontal,
  TbSearch,
  TbX,
  TbChevronLeft,
  TbChevronRight,
} from "react-icons/tb";

const SORT_OPTIONS = [
  { value: "score", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
];

const parentIdOf = (parent) => {
  if (!parent) return null;
  return String(parent._id || parent);
};

const ShopClient = ({ data, slug = "" }) => {
  const abortRef = useRef(null);
  const [shop, setShop] = useState(data);
  const [currentSlug, setCurrentSlug] = useState(slug);
  const [softLoading, setSoftLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filters = shop.filters || {};
  const facets = shop.facets || {};
  const bounds = useMemo(() => {
    const min = Number(facets.price?.min) || 0;
    const max = Number(facets.price?.max) || 0;
    return { min, max: max > min ? max : min + 1000 };
  }, [facets.price?.min, facets.price?.max]);

  const [query, setQuery] = useState(filters.q || "");
  const [rangeMin, setRangeMin] = useState(
    Number(filters.minPrice) || bounds.min
  );
  const [rangeMax, setRangeMax] = useState(
    Number(filters.maxPrice) || bounds.max
  );

  useEffect(() => {
    setShop(data);
    setCurrentSlug(slug);
  }, [data, slug]);

  useEffect(() => {
    setQuery(filters.q || "");
    setRangeMin(Number(filters.minPrice) || bounds.min);
    setRangeMax(Number(filters.maxPrice) || bounds.max);
  }, [filters.q, filters.minPrice, filters.maxPrice, bounds.min, bounds.max]);

  const categoryTree = useMemo(() => {
    const list = facets.categories || [];
    const map = {};
    list.forEach((cat) => {
      map[String(cat._id)] = { ...cat, children: [] };
    });
    const roots = [];
    list.forEach((cat) => {
      const id = String(cat._id);
      const pid = parentIdOf(cat.parent);
      if (pid && map[pid]) map[pid].children.push(map[id]);
      else roots.push(map[id]);
    });
    return roots;
  }, [facets.categories]);

  const buildUrls = (patch, { resetPage = true } = {}) => {
    const next = {
      q: filters.q,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      smell: filters.smell,
      suitableFor: filters.suitableFor,
      tag: filters.tag,
      inStock: filters.inStock,
      sort: shop.sort,
      page: shop.page,
      ...patch,
    };
    if (resetPage) next.page = 1;

    const params = new URLSearchParams();
    const nextSlug = patch.slug !== undefined ? patch.slug : currentSlug;
    if (nextSlug) params.set("slug", nextSlug);
    if (next.q) params.set("q", next.q);
    if (next.minPrice !== "" && next.minPrice != null) {
      params.set("minPrice", String(next.minPrice));
    }
    if (next.maxPrice !== "" && next.maxPrice != null) {
      params.set("maxPrice", String(next.maxPrice));
    }
    if (next.smell) params.set("smell", next.smell);
    if (next.suitableFor) params.set("suitableFor", next.suitableFor);
    if (next.tag) params.set("tag", next.tag);
    if (next.inStock) params.set("inStock", "1");
    if (next.sort && next.sort !== "score") params.set("sort", next.sort);
    if (next.page && next.page > 1) params.set("page", String(next.page));

    const apiUrl = `/api/shop?${params.toString()}`;
    const pageParams = new URLSearchParams(params);
    pageParams.delete("slug");
    const qs = pageParams.toString();
    const pageUrl = `${nextSlug ? `/category/${nextSlug}` : "/category"}${
      qs ? `?${qs}` : ""
    }`;

    return { apiUrl, pageUrl, nextSlug };
  };

  const go = async (patch, options) => {
    const { apiUrl, pageUrl, nextSlug } = buildUrls(patch, options);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setSoftLoading(true);
    try {
      const res = await fetch(apiUrl, { signal: controller.signal });
      const json = await res.json();
      if (!res.ok || json.missing) return;
      setShop(json);
      setCurrentSlug(nextSlug || "");
      window.history.replaceState(null, "", pageUrl);
    } catch (err) {
      if (err.name !== "AbortError") console.error(err);
    } finally {
      if (!controller.signal.aborted) setSoftLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query !== (filters.q || "")) go({ q: query });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const applyPrice = () => {
    const min = Math.min(rangeMin, rangeMax);
    const max = Math.max(rangeMin, rangeMax);
    if (min === bounds.min && max === bounds.max) {
      go({ minPrice: "", maxPrice: "" });
      return;
    }
    go({ minPrice: min, maxPrice: max });
  };

  const toggleValue = (key, value) => {
    go({ [key]: filters[key] === value ? "" : value });
  };

  const activeChips = [
    filters.q && { key: "q", label: `جستجو: ${filters.q}` },
    filters.smell && { key: "smell", label: `عطر: ${filters.smell}` },
    filters.suitableFor && { key: "suitableFor", label: filters.suitableFor },
    filters.tag && { key: "tag", label: `#${filters.tag}` },
    filters.inStock && { key: "inStock", label: "فقط موجود" },
    (filters.minPrice !== "" || filters.maxPrice !== "") && {
      key: "price",
      label: `${faNum(filters.minPrice || bounds.min)} – ${faNum(
        filters.maxPrice || bounds.max
      )} تومان`,
    },
  ].filter(Boolean);

  const clearChip = (key) => {
    if (key === "price") go({ minPrice: "", maxPrice: "" });
    else if (key === "inStock") go({ inStock: false });
    else go({ [key]: "" });
  };

  const pageItems = useMemo(() => {
    const pages = shop.pages || 1;
    const current = shop.page || 1;
    const items = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(pages, current + 2);
    for (let i = start; i <= end; i += 1) items.push(i);
    return items;
  }, [shop.page, shop.pages]);

  const minPercent = ((rangeMin - bounds.min) / (bounds.max - bounds.min)) * 100;
  const maxPercent = ((rangeMax - bounds.min) / (bounds.max - bounds.min)) * 100;

  const renderCats = (nodes, level = 0) =>
    nodes.map((node) => (
      <div key={node._id} className={styles.cat_group}>
        <button
          type="button"
          className={`${styles.cat_item} ${
            currentSlug === node.slug ? styles.cat_active : ""
          }`}
          style={{ paddingRight: `${10 + level * 16}px` }}
          onClick={() => go({ slug: node.slug })}
        >
          <span className={styles.cat_icon}>
            <CategoryIcon icon={node.icon || "default"} size="1rem" />
          </span>
          <span className={styles.cat_name}>{node.title}</span>
          <span className={styles.cat_count}>{faNum(node.count)}</span>
        </button>
        {node.children?.length > 0 && renderCats(node.children, level + 1)}
      </div>
    ));

  const title = shop.category?.title || "فروشگاه";

  return (
    <>
      <nav className={styles.breadcrumb}>
        <Link href="/">خانه</Link>
        <span>/</span>
        <Link href="/category">فروشگاه</Link>
        {shop.category && (
          <>
            <span>/</span>
            <p>{shop.category.title}</p>
          </>
        )}
      </nav>

      <article className={styles.sheet}>
        <header className={styles.hero}>
          <div className={styles.hero_copy}>
            <div className={styles.hero_line}>
              <p className={styles.kicker}>خرید قهوه</p>
              <span className={styles.hero_sep} aria-hidden="true" />
              <h1>{title}</h1>
              <span className={styles.hero_sep} aria-hidden="true" />
              <p className={styles.subtitle}>
                {faNum(shop.total || 0)} محصول آماده انتخاب و سفارش
              </p>
            </div>
            {shop.category?.description && (
              <p className={styles.hero_desc}>{shop.category.description}</p>
            )}
          </div>
          <div className={styles.search}>
            <TbSearch />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی نام، تگ یا عطر..."
            />
          </div>
        </header>

        <div className={styles.toolbar}>
          <button
            type="button"
            className={styles.filter_btn}
            onClick={() => setSidebarOpen(true)}
          >
            <TbAdjustmentsHorizontal />
            فیلترها
          </button>
          <p className={styles.count}>
            نمایش {faNum((shop.products || []).length)} از{" "}
            {faNum(shop.total || 0)} کالا
          </p>
        </div>

        {activeChips.length > 0 && (
          <div className={styles.chips}>
            {activeChips.map((chip) => (
              <button key={chip.key} type="button" onClick={() => clearChip(chip.key)}>
                {chip.label}
                <TbX />
              </button>
            ))}
            <button
              type="button"
              className={styles.clear_all}
              onClick={() => go({
                q: "",
                minPrice: "",
                maxPrice: "",
                smell: "",
                suitableFor: "",
                tag: "",
                inStock: false,
                slug: "",
              })}
            >
              حذف همه فیلترها
            </button>
          </div>
        )}

        <div className={styles.layout}>
          {sidebarOpen && (
            <button
              type="button"
              className={styles.backdrop}
              aria-label="بستن فیلتر"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebar_open : ""}`}>
            <div className={styles.sidebar_head}>
              <h2>فیلترها</h2>
              <button type="button" className={styles.close} onClick={() => setSidebarOpen(false)}>
                <TbX />
              </button>
            </div>

            <section>
              <h3>بازه قیمت</h3>
              <div className={styles.price_values}>
                <span>{faNum(rangeMin)} تومان</span>
                <span>{faNum(rangeMax)} تومان</span>
              </div>
              <div className={styles.slider}>
                <div className={styles.slider_track} />
                <div
                  className={styles.slider_fill}
                  style={{
                    left: `${minPercent}%`,
                    width: `${Math.max(0, maxPercent - minPercent)}%`,
                  }}
                />
                <input
                  type="range"
                  min={bounds.min}
                  max={bounds.max}
                  value={rangeMin}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setRangeMin(Math.min(value, rangeMax));
                  }}
                  onMouseUp={applyPrice}
                  onTouchEnd={applyPrice}
                />
                <input
                  type="range"
                  min={bounds.min}
                  max={bounds.max}
                  value={rangeMax}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setRangeMax(Math.max(value, rangeMin));
                  }}
                  onMouseUp={applyPrice}
                  onTouchEnd={applyPrice}
                />
              </div>
            </section>

            <section>
              <label className={styles.toggle_row}>
                <span>فقط کالاهای موجود</span>
                <span className={styles.switch}>
                  <input
                    type="checkbox"
                    checked={!!filters.inStock}
                    onChange={() => go({ inStock: !filters.inStock })}
                  />
                  <span className={styles.knob} />
                </span>
              </label>
            </section>

            <section>
              <h3>دسته‌بندی</h3>
              <button
                type="button"
                className={`${styles.cat_item} ${!currentSlug ? styles.cat_active : ""}`}
                onClick={() => go({ slug: "" })}
              >
                <span className={styles.cat_icon}>
                  <CategoryIcon icon="default" size="1rem" />
                </span>
                <span className={styles.cat_name}>همه محصولات</span>
              </button>
              {renderCats(categoryTree)}
            </section>

            {facets.smells?.length > 0 && (
              <section>
                <h3>عطر و بو</h3>
                {facets.smells.map((item) => (
                  <label key={item.value} className={styles.toggle_row}>
                    <span>
                      {item.value}
                      <em>{faNum(item.count)}</em>
                    </span>
                    <span className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={filters.smell === item.value}
                        onChange={() => toggleValue("smell", item.value)}
                      />
                      <span className={styles.knob} />
                    </span>
                  </label>
                ))}
              </section>
            )}

            {facets.suitableFor?.length > 0 && (
              <section>
                <h3>مناسب برای</h3>
                {facets.suitableFor.map((item) => (
                  <label key={item.value} className={styles.toggle_row}>
                    <span>
                      {item.value}
                      <em>{faNum(item.count)}</em>
                    </span>
                    <span className={styles.switch}>
                      <input
                        type="checkbox"
                        checked={filters.suitableFor === item.value}
                        onChange={() => toggleValue("suitableFor", item.value)}
                      />
                      <span className={styles.knob} />
                    </span>
                  </label>
                ))}
              </section>
            )}

            {facets.tags?.length > 0 && (
              <section>
                <h3>برچسب‌ها</h3>
                <div className={styles.tags}>
                  {facets.tags.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      className={filters.tag === item.value ? styles.tag_active : ""}
                      onClick={() => toggleValue("tag", item.value)}
                    >
                      {item.value}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </aside>

          <div className={styles.main}>
            <div className={styles.sort_tabs} role="tablist" aria-label="مرتب‌سازی">
              {SORT_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={shop.sort === item.value}
                  className={shop.sort === item.value ? styles.sort_active : ""}
                  onClick={() => go({ sort: item.value })}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className={styles.main_body}>
            {softLoading && (
              <div className={styles.soft_load}>
                <SiteLoader compact />
              </div>
            )}

            {(shop.products || []).length === 0 && !softLoading ? (
              <div className={styles.empty}>
                <p>محصولی با این فیلترها پیدا نشد.</p>
                <button type="button" onClick={() => go({ slug: "", q: "", minPrice: "", maxPrice: "", smell: "", suitableFor: "", tag: "", inStock: false })}>
                  مشاهده همه محصولات
                </button>
              </div>
            ) : (
              <div className={`${styles.grid} ${softLoading ? styles.grid_dim : ""}`}>
                {(shop.products || []).map((product) => (
                  <Product key={product._id} {...product} variant="shop" />
                ))}
              </div>
            )}

            {shop.pages > 1 && (
              <div className={styles.pagination}>
                <button
                  type="button"
                  disabled={shop.page <= 1}
                  onClick={() => go({ page: shop.page - 1 }, { resetPage: false })}
                >
                  <TbChevronRight />
                  قبلی
                </button>
                {pageItems.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={item === shop.page ? styles.page_active : ""}
                    onClick={() => go({ page: item }, { resetPage: false })}
                  >
                    {faNum(item)}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={shop.page >= shop.pages}
                  onClick={() => go({ page: shop.page + 1 }, { resetPage: false })}
                >
                  بعدی
                  <TbChevronLeft />
                </button>
              </div>
            )}
            </div>
          </div>
        </div>
      </article>

      <ShopExtras featuredProducts={shop.featured || []} />
    </>
  );
};

export default ShopClient;
