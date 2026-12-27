"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Navbar.module.css";
import Link from "next/link";
import CategoryIcon from "@/components/ui/categoryicon/CategoryIcon";
import AnnouncementBar from "@/components/layout/announcementBar/AnnouncementBar";
import MobileDock from "@/components/layout/navbar/MobileDock";
import {
    TbUserCircle, TbChevronDown,
    TbShoppingBag, TbHeadset, TbMessageCircle, TbHeart, TbUserEdit, TbLogout, TbLogin, TbUserPlus,
    TbShoppingCart, TbTrash, TbCoffee, TbLayoutGrid, TbArrowLeft, TbArrowsExchange, TbSettings,
} from "react-icons/tb";
import { FaShoppingCart, FaRegHeart } from "react-icons/fa";
import { notify } from "@/lib/client/notify";
import { faNum } from "@/lib/format/faNumber";
import { loadWishlist, getWishlistSnapshot, resetWishlist } from "@/lib/client/wishlistStore";
import { getCompareList } from "@/lib/client/compareStore";
import CompareBar from "@/components/ui/compare/CompareBar";
import { DEFAULT_HOME_SETTINGS, isAnnouncementVisible } from "@/lib/catalog/homeSettings";

// تابع کمکی برای دریافت شناسهٔ والد
const getParentId = (parent) => (parent?._id ? parent._id : parent);

// ساخت درخت
const buildTree = (flatList) => {
    const map = {};
    flatList.forEach((cat) => {
        map[cat._id] = { ...cat, children: [] };
    });

    const roots = [];
    flatList.forEach((cat) => {
        const parentId = getParentId(cat.parent);
        if (parentId && map[parentId]) {
            map[parentId].children.push(map[cat._id]);
        } else {
            roots.push(map[cat._id]);
        }
    });
    return roots;
};

function Navbar({ variant, initialCategories, initialSettings }) {
    const [fixTop, setFixTop] = useState(false);
    const [user, setUser] = useState(null);
    const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [catDropdownOpen, setCatDropdownOpen] = useState(false);
    const [cart, setCart] = useState([]);
    const [categories, setCategories] = useState(initialCategories || []);
    const [announce, setAnnounce] = useState(initialSettings || DEFAULT_HOME_SETTINGS);
    const [wishCount, setWishCount] = useState(0);
    const [compareCount, setCompareCount] = useState(0);
    const dropdownRef = useRef(null);
    const cartRef = useRef(null);
    const catRef = useRef(null);
    const closeTimeoutRef = useRef(null);
    const router = useRouter();

    const totalItems = cart.reduce((sum, item) => sum + (Number(item.count) || 1), 0);
    const cartTotal = cart.reduce((sum, item) => sum + (item.price || 0) * (item.count || 1), 0);
    const barVisible = isAnnouncementVisible(announce);

    const isMobileView = () => typeof window !== "undefined" && window.innerWidth <= 768;

    useEffect(() => {
        const fixNavbarToTop = () => setFixTop(window.pageYOffset > 105);
        window.addEventListener("scroll", fixNavbarToTop, { passive: true });
        return () => window.removeEventListener("scroll", fixNavbarToTop);
    }, []);

    useEffect(() => {
        const isMobile = window.innerWidth <= 768;
        const anyOpen = mobileDropdownOpen || cartOpen || catDropdownOpen;
        document.body.style.overflow = anyOpen && isMobile ? "hidden" : "";
        const handleResize = () => {
            const mobile = window.innerWidth <= 768;
            document.body.style.overflow = (mobileDropdownOpen || cartOpen || catDropdownOpen) && mobile ? "hidden" : "";
        };
        window.addEventListener("resize", handleResize);
        return () => { window.removeEventListener("resize", handleResize); document.body.style.overflow = ""; };
    }, [mobileDropdownOpen, cartOpen, catDropdownOpen]);

    useEffect(() => {
        const loadNav = async () => {
            const skipCats = initialCategories !== undefined;
            const skipSettings = initialSettings !== undefined;
            const [userRes, catRes, settingsRes] = await Promise.all([
                fetch("/api/auth/me"),
                skipCats ? Promise.resolve(null) : fetch("/api/categories"),
                skipSettings ? Promise.resolve(null) : fetch("/api/settings/home"),
            ]);
            try {
                if (userRes.status === 200) setUser(await userRes.json());
            } catch {
                setUser(null);
            }
            if (!skipCats) {
                try {
                    if (catRes?.ok) setCategories(await catRes.json());
                } catch { /* ignore */ }
            }
            if (!skipSettings) {
                try {
                    const data = settingsRes?.ok ? await settingsRes.json() : null;
                    if (data) setAnnounce(data);
                } catch { /* ignore */ }
            }
        };
        loadNav();
    }, [initialCategories, initialSettings]);

    useEffect(() => {
        const loadCart = () => setCart(JSON.parse(localStorage.getItem("cart")) || []);
        loadCart();
        window.addEventListener("cart-updated", loadCart);
        window.addEventListener("focus", loadCart);
        return () => { window.removeEventListener("cart-updated", loadCart); window.removeEventListener("focus", loadCart); };
    }, []);

    useEffect(() => {
        const syncWish = (event) => {
            setWishCount(event?.detail?.count ?? getWishlistSnapshot().count);
        };
        loadWishlist().then(() => setWishCount(getWishlistSnapshot().count));
        window.addEventListener("wishlist-updated", syncWish);
        return () => window.removeEventListener("wishlist-updated", syncWish);
    }, [user]);

    useEffect(() => {
        const syncCompare = (event) => {
            setCompareCount(event?.detail?.count ?? getCompareList().length);
        };
        syncCompare({ detail: { count: getCompareList().length } });
        window.addEventListener("compare-updated", syncCompare);
        return () => window.removeEventListener("compare-updated", syncCompare);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (cartOpen && cartRef.current && !cartRef.current.contains(event.target)) setCartOpen(false);
            if (mobileDropdownOpen && dropdownRef.current && !dropdownRef.current.contains(event.target)) setMobileDropdownOpen(false);
            if (catDropdownOpen && catRef.current && !catRef.current.contains(event.target)) setCatDropdownOpen(false);
        };
        const handleResize = () => { if (!isMobileView()) { setMobileDropdownOpen(false); setCatDropdownOpen(false); } };
        document.addEventListener("mousedown", handleClickOutside);
        window.addEventListener("resize", handleResize);
        return () => { document.removeEventListener("mousedown", handleClickOutside); window.removeEventListener("resize", handleResize); };
    }, [cartOpen, mobileDropdownOpen, catDropdownOpen]);

    const closeAll = () => { setMobileDropdownOpen(false); setCartOpen(false); setCatDropdownOpen(false); };

    const toggleMobileDropdown = (e) => {
        if (!isMobileView()) return;
        e.preventDefault(); e.stopPropagation();
        setMobileDropdownOpen(p => !p); setCartOpen(false); setCatDropdownOpen(false);
    };

    const toggleCatMobile = (e) => {
        if (!isMobileView()) return;
        e.preventDefault(); e.stopPropagation();
        setCatDropdownOpen(p => !p); setMobileDropdownOpen(false); setCartOpen(false);
    };

    const toggleCartMobile = (e) => {
        if (!isMobileView()) return;
        e.preventDefault();
        setCartOpen(p => !p); setMobileDropdownOpen(false); setCatDropdownOpen(false);
    };

    const handleCartMouseEnter = () => { if (!isMobileView()) { clearTimeout(closeTimeoutRef.current); setCartOpen(true); } };
    const handleCartMouseLeave = () => { if (!isMobileView()) { clearTimeout(closeTimeoutRef.current); closeTimeoutRef.current = setTimeout(() => setCartOpen(false), 200); } };
    const handleCartContentMouseEnter = () => { if (!isMobileView()) { clearTimeout(closeTimeoutRef.current); setCartOpen(true); } };
    const handleCartContentMouseLeave = () => { if (!isMobileView()) { clearTimeout(closeTimeoutRef.current); closeTimeoutRef.current = setTimeout(() => setCartOpen(false), 200); } };

    const handleLogout = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch("/api/auth/signout", { method: "POST" });
            if (res.ok) {
                setUser(null);
                setWishCount(0);
                closeAll();
                resetWishlist();
                notify.success("با موفقیت خارج شدید");
                router.push("/");
            }
        } catch { notify.error("مشکلی در خروج رخ داد"); }
    };

    const removeFromCart = (id) => {
        const updated = cart.filter(item => item.id !== id);
        setCart(updated); localStorage.setItem("cart", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("cart-updated"));
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (cart.length === 0) { notify.warning("سبد خرید خالی است"); return; }
        closeAll();
        notify.info("برای پرداخت، اطلاعات ارسال را تکمیل کنید");
        router.push("/cart");
    };

    // ساخت درخت دسته‌بندی‌ ها برای نمایش سلسله‌مراتبی
    const categoryTree = buildTree(categories.filter(c => c.isActive));

    const renderCategoryLinks = (nodes, level = 0) => {
        return nodes.map(node => (
            <React.Fragment key={node._id}>
                <Link
                    href={`/category/${node.slug}`}
                    className={level > 0 ? styles.cat_child_link : styles.cat_parent_link}
                    style={level > 0 ? { paddingRight: `${16 + level * 10}px` } : {}}
                >
                    {level > 0 && <span className={styles.cat_branch_dot} />}
                    <CategoryIcon icon={node.icon} size={level > 0 ? "0.88rem" : "1.05rem"} />
                    {node.title}
                </Link>
                {node.children?.length > 0 && renderCategoryLinks(node.children, level + 1)}
            </React.Fragment>
        ));
    };

    return (
        <div className={styles.site_header}>
        <AnnouncementBar settings={announce} />
        <nav
            className={`${fixTop ? styles.navbar_fixed : styles.navbar} ${
                variant === "product" || variant === "shop" ? styles.theme_product : ""
            } ${variant === "shop" || variant === "product" ? styles.theme_shop : ""} ${
                barVisible ? styles.has_announce : ""
            }`}
        >
            {(mobileDropdownOpen || cartOpen || catDropdownOpen) && (
                <div className={styles.dropdown_backdrop} onClick={closeAll} aria-hidden="true" />
            )}

            <main>
                <div>
                    <Link href="/"><img src="/images/logo.png" alt="Logo" /></Link>
                </div>

                {user?.role === "ADMIN" && (
                    <Link href="/p-admin" className={styles.admin_mobile}>
                        <TbSettings />
                        پنل ادمین
                    </Link>
                )}

                <ul className={styles.links}>

                    {/* ── Categories Dropdown ── */}
                    <li
                        ref={catRef}
                        className={`${styles.dropdown} ${catDropdownOpen ? styles.dropdownOpen : ""}`}
                    >
                        <Link
                            href="/category"
                            onClick={toggleCatMobile}
                            className={styles.dropdown_trigger}
                        >
                            <TbLayoutGrid className={styles.account_icon} />
                            <span>دسته‌بندی ها</span>
                            <TbChevronDown className={`${styles.dropdown_icons} ${catDropdownOpen ? styles.arrow_open : ""}`} />
                        </Link>

                        <div className={`${styles.dropdown_content} ${styles.cat_dropdown_content}`} onClick={closeAll}>
                            <div className={styles.dropdown_header}>
                                <div className={`${styles.avatar} ${styles.cat_avatar}`}>
                                    <TbLayoutGrid style={{ fontSize: "1.1rem" }} />
                                </div>
                                <div className={styles.header_info}>
                                    <span className={styles.header_name}>دسته‌بندی‌ها</span>
                                    <span className={styles.header_role}>{faNum(categories.filter(c => c.isActive).length)} دسته</span>
                                </div>
                            </div>
                            <div className={styles.dropdown_divider} />

                            {categories.filter(c => c.isActive).length === 0 ? (
                                <div style={{ padding: "12px 16px", fontSize: "13px", color: "rgba(52,24,14,0.45)", textAlign: "center" }}>
                                    دسته‌بندی یافت نشد
                                </div>
                            ) : (
                                <>
                                    {renderCategoryLinks(categoryTree)}
                                    <div className={styles.dropdown_divider} />
                                </>
                            )}

                            <Link href="/category" className={styles.cat_all_link}>
                                <TbArrowLeft className={styles.item_icon} />
                                مشاهده همه محصولات
                            </Link>
                        </div>
                    </li>

                    <li><Link href="/">خانه</Link></li>
                    <li><Link href="/category">فروشگاه</Link></li>

                    <li><Link href="/blog">وبلاگ</Link></li>
                    <li><Link href="/contact-us">تماس با ما</Link></li>
                    <li><Link href="/about-us">درباره ما</Link></li>
                    {user?.role === "ADMIN" && (
                        <li className={styles.admin_nav}>
                            <Link href="/p-admin" className={styles.admin_entry}>
                                <TbSettings />
                                ورود به پنل ادمین
                            </Link>
                        </li>
                    )}

                    {/* ── Profile Dropdown ── */}
                    <li ref={dropdownRef} className={`${styles.dropdown} ${mobileDropdownOpen ? styles.dropdownOpen : ""}`}>
                        <Link href={user ? "/p-user" : "/login-register"} onClick={toggleMobileDropdown} className={styles.dropdown_trigger}>
                            <TbUserCircle className={styles.account_icon} />
                            {user ? (
                                <span>{user.name}</span>
                            ) : (
                                <span className={styles.auth_label}>
                                    <b>ورود</b>
                                    <i />
                                    <b>عضویت</b>
                                </span>
                            )}
                            <TbChevronDown className={`${styles.dropdown_icons} ${mobileDropdownOpen ? styles.arrow_open : ""}`} />
                        </Link>
                        <div className={styles.dropdown_content} onClick={closeAll}>
                            {user ? (
                                <>
                                    <div className={styles.dropdown_header}>
                                        <div className={styles.avatar}>{user.name?.charAt(0)}</div>
                                        <div className={styles.header_info}>
                                            <span className={styles.header_name}>{user.name}</span>
                                            <span className={styles.header_role}>
                                                {user.role === "ADMIN" ? "ادمین" : "حساب کاربری"}
                                            </span>
                                        </div>
                                    </div>
                                    <div className={styles.dropdown_divider} />
                                    <Link href="/p-user/orders"><TbShoppingBag className={styles.item_icon} /> سفارش‌ های شما</Link>
                                    <Link href="/p-user/tickets"><TbHeadset className={styles.item_icon} /> تیکت‌ های پشتیبانی</Link>
                                    <Link href="/p-user/comments"><TbMessageCircle className={styles.item_icon} /> کامنت ‌ها</Link>
                                    <Link href="/p-user/wishlist"><TbHeart className={styles.item_icon} /> علاقه‌مندی‌ ها</Link>
                                    <Link href="/p-user/account-details"><TbUserEdit className={styles.item_icon} /> جزئیات اکانت</Link>
                                    {user.role === "ADMIN" && (
                                        <Link href="/p-admin"><TbSettings className={styles.item_icon} /> ورود به پنل ادمین</Link>
                                    )}
                                    <div className={styles.dropdown_divider} />
                                    <Link href="#" onClick={handleLogout} className={styles.logout_link}>
                                        <TbLogout className={styles.item_icon} /> خروج از حساب
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <div className={styles.dropdown_header}>
                                        <div className={styles.avatar_guest}><TbUserCircle /></div>
                                        <div className={styles.header_info}>
                                            <span className={styles.header_name}>خوش آمدید</span>
                                            <span className={styles.header_role}>وارد شوید یا ثبت‌نام کنید</span>
                                        </div>
                                    </div>
                                    <div className={styles.dropdown_divider} />
                                    <Link href="/login-register"><TbLogin className={styles.item_icon} /> ورود به حساب</Link>
                                    <Link href="/login-register"><TbUserPlus className={styles.item_icon} /> ثبت‌نام</Link>
                                </>
                            )}
                        </div>
                    </li>
                </ul>

                <div className={styles.navbar_icons}>
                    <Link href="/compare"><TbArrowsExchange /><span>{faNum(compareCount)}</span></Link>
                    <Link href="/wishlist"><FaRegHeart /><span>{faNum(wishCount)}</span></Link>

                    {/* ── Cart Dropdown ── */}
                    <div ref={cartRef} className={`${styles.cart_dropdown} ${cartOpen ? styles.cartOpen : ""}`} onMouseEnter={handleCartMouseEnter} onMouseLeave={handleCartMouseLeave}>
                        <Link href="/cart" className={styles.cart_icon_wrapper} onClick={(e) => { if (isMobileView()) { e.preventDefault(); toggleCartMobile(e); } }}>
                            <FaShoppingCart />
                            <span>{faNum(totalItems)}</span>
                        </Link>
                        <div className={styles.cart_dropdown_content} onMouseEnter={handleCartContentMouseEnter} onMouseLeave={handleCartContentMouseLeave}>
                            <div className={styles.dropdown_header}>
                                <div className={`${styles.avatar} ${styles.cart_avatar}`}><TbShoppingCart style={{ fontSize: "1.1rem" }} /></div>
                                <div className={styles.header_info}>
                                    <span className={styles.header_name}>سبد خرید</span>
                                    <span className={styles.header_role}>{cart.length === 0 ? "خالی است" : `${faNum(totalItems)} کالا`}</span>
                                </div>
                                {cart.length > 0 && <span className={styles.cart_count_badge}>{faNum(totalItems)}</span>}
                            </div>
                            <div className={styles.dropdown_divider} />
                            {cart.length === 0 ? (
                                <div className={styles.empty_cart}>
                                    <div className={styles.empty_icon_wrap}><TbCoffee className={styles.empty_cart_icon} /></div>
                                    <p className={styles.empty_cart_title}>سبد خرید خالی است</p>
                                    <p className={styles.empty_cart_sub}>قهوه مورد علاقه‌ات رو انتخاب کن</p>
                                    <Link href="/category" className={styles.browse_btn}>رفتن به فروشگاه</Link>
                                </div>
                            ) : (
                                <>
                                    <div className={styles.cart_items}>
                                        {cart.slice(0, 3).map(item => (
                                            <div key={item.id} className={styles.cart_item}>
                                                <img src={item.image || "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png"} alt={item.name} className={styles.cart_item_img} onError={e => { e.target.src = "/images/logo.png"; }} />
                                                <div className={styles.cart_item_info}>
                                                    <span className={styles.cart_item_name}>{item.name}</span>
                                                    <span className={styles.cart_item_meta}>{faNum(item.count)} × {faNum(item.price)} تومان</span>
                                                </div>
                                                <TbTrash className={styles.remove_item_icon} onClick={e => { e.preventDefault(); e.stopPropagation(); removeFromCart(item.id); }} />
                                            </div>
                                        ))}
                                        {cart.length > 3 && <div className={styles.more_items}>+ {faNum(cart.length - 3)} کالای دیگر</div>}
                                    </div>
                                    <div className={styles.dropdown_divider} />
                                    <div className={styles.cart_total_row}>
                                        <span>جمع کل:</span>
                                        <strong className={styles.cart_total_price}>{faNum(cartTotal)} تومان</strong>
                                    </div>
                                    <div className={styles.cart_actions}>
                                        <Link href="/cart" className={styles.view_cart_btn}>مشاهده سبد</Link>
                                        <a href="#" onClick={handleCheckout} className={styles.checkout_btn}>
                                            <TbShoppingBag style={{ fontSize: "0.95rem" }} />
                                            تسویه حساب
                                        </a>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </nav>
        <MobileDock
          user={user}
          cartCount={totalItems}
          wishCount={wishCount}
          onLogout={handleLogout}
          categories={categoryTree}
        />
        <CompareBar />
        </div>
    );
}

export default Navbar;