import { ImReply } from "react-icons/im";
import { FaComments, FaHeart, FaShoppingBag, FaUsers } from "react-icons/fa";
import { BiCategory } from "react-icons/bi";
import {
  MdOutlineAttachMoney,
  MdViewCarousel,
  MdOutlineArticle,
  MdOutlineLocalShipping,
  MdSms,
  MdOutlineSend,
} from "react-icons/md";
import { TbListDetails, TbSettings } from "react-icons/tb";

export const ADMIN_NAV = [
  { href: "/p-admin", label: "پیشخوان", hint: "آمار فروش و خلاصه پنل", Icon: ImReply, exact: true, keywords: ["داشبورد", "خانه"] },
  { href: "/p-admin/categories", label: "دسته‌بندی‌ها", hint: "دسته‌های فروشگاه", Icon: BiCategory, keywords: ["دسته", "برند"] },
  { href: "/p-admin/products", label: "محصولات", hint: "افزودن و ویرایش کالا", Icon: FaShoppingBag, keywords: ["محصول", "کالا"] },
  { href: "/p-admin/orders", label: "سفارش‌ها", hint: "پیگیری خرید مشتریان", Icon: MdOutlineLocalShipping, keywords: ["سفارش", "خرید"] },
  { href: "/p-admin/discounts", label: "تخفیفات", hint: "کد تخفیف و شگفت‌انگیز", Icon: MdOutlineAttachMoney, keywords: ["تخفیف", "کد"] },
  { href: "/p-admin/users", label: "کاربران", hint: "نقش و حساب‌ها", Icon: FaUsers, keywords: ["کاربر", "ادمین"] },
  { href: "/p-admin/comments", label: "کامنت‌ها", hint: "تأیید نظرها", Icon: FaComments, keywords: ["نظر", "کامنت"] },
  { href: "/p-admin/articles", label: "مقالات", hint: "نوشته‌های وبلاگ", Icon: MdOutlineArticle, keywords: ["مقاله", "بلاگ", "وبلاگ"] },
  { href: "/p-admin/tickets", label: "تیکت‌ها", hint: "پشتیبانی مشتریان", Icon: MdSms, keywords: ["تیکت", "پشتیبانی"] },
  { href: "/p-admin/sliders", label: "اسلایدرها", hint: "بنر و نمایش خانه", Icon: MdViewCarousel, keywords: ["اسلاید", "بنر"] },
];

export const USER_NAV = [
  { href: "/p-user", label: "پیشخوان", hint: "خلاصه حساب شما", Icon: ImReply, exact: true, keywords: ["داشبورد", "خانه"] },
  { href: "/p-user/orders", label: "سفارش‌ها", hint: "خریدهای ثبت‌شده", Icon: FaShoppingBag, keywords: ["سفارش", "خرید"] },
  { href: "/p-user/tickets", label: "تیکت‌های پشتیبانی", hint: "پیام‌های قبلی شما", Icon: MdSms, keywords: ["تیکت", "پشتیبانی"] },
  { href: "/p-user/tickets/sendTicket", label: "ارسال تیکت", hint: "درخواست جدید به پشتیبانی", Icon: MdOutlineSend, keywords: ["ارسال", "تیکت جدید"] },
  { href: "/p-user/comments", label: "کامنت‌ها", hint: "نظرهایی که ثبت کردید", Icon: FaComments, keywords: ["نظر", "کامنت"] },
  { href: "/p-user/wishlist", label: "علاقه‌مندی‌ها", hint: "کالاهای ذخیره‌شده", Icon: FaHeart, keywords: ["علاقه", "لیست"] },
  { href: "/p-user/account-details", label: "جزئیات اکانت", hint: "نام، عکس و رمز عبور", Icon: TbListDetails, keywords: ["پروفایل", "حساب", "رمز"] },
];

export const extraPanelLinks = (variant, role) => {
  const extra = [];
  if (variant === "admin") {
    extra.push({
      href: "/p-user",
      label: "حساب کاربری",
      hint: "پنل کاربری خودتان",
      Icon: TbListDetails,
      keywords: ["پروفایل", "حساب"],
    });
  }
  if (variant === "user" && role === "ADMIN") {
    extra.push({
      href: "/p-admin",
      label: "پنل ادمین",
      hint: "مدیریت فروشگاه",
      Icon: TbSettings,
      accent: true,
      keywords: ["ادمین", "مدیر"],
    });
  }
  return extra;
};

export const isPanelActive = (path, href, exact) => {
  if (exact || href === "/p-user" || href === "/p-admin") return path === href;
  if (href === "/p-user/tickets") {
    return path === href || (path.startsWith("/p-user/tickets/") && !path.includes("sendTicket"));
  }
  return path === href || path.startsWith(`${href}/`);
};

const pageHaystack = (item) =>
  [item.label, item.href, item.hint, ...(item.keywords || [])].filter(Boolean).join(" ");

export const allPanelPages = (variant, role) => [
  ...(variant === "admin" ? ADMIN_NAV : USER_NAV),
  ...extraPanelLinks(variant, role),
  { href: "/", label: "فروشگاه", hint: "بازگشت به فروشگاه", keywords: ["خانه", "شاپ"] },
];

export const searchPanelShortcuts = (variant, query, role) => {
  const q = String(query || "").trim();
  return allPanelPages(variant, role)
    .filter((item) => !q || pageHaystack(item).includes(q) || item.label.includes(q))
    .map((item) => ({
      id: `page:${item.href}`,
      label: item.label,
      group: "صفحات پنل",
      href: item.href,
    }));
};
