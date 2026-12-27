import { cache } from "react";
import connectToDB from "@/lib/db/connect";
import ProductModel from "@/lib/db/models/Product";
import CategoryModel from "@/lib/db/models/Category";
import SiteSettingModel from "@/lib/db/models/SiteSetting";
import { listArticles } from "@/lib/server/articleStore";
import { normalizeHomeSettings } from "@/lib/catalog/homeSettings";

const HOME_TTL_MS = 60_000;
const HOME_PRODUCT_FIELDS = "name price discount img stock score category comments";

let memory = { data: null, expires: 0 };

export const invalidateHomeCache = () => {
  memory = { data: null, expires: 0 };
};

const pickProduct = (product) => ({
  _id: String(product._id),
  name: product.name,
  price: product.price,
  discount: product.discount || 0,
  img: product.img,
  stock: product.stock,
  score: product.score,
  category: product.category
    ? { title: product.category.title, slug: product.category.slug }
    : null,
});

const commentCount = (product) =>
  Array.isArray(product.comments) ? product.comments.length : 0;

const byNewestId = (a, b) => String(b._id).localeCompare(String(a._id));

async function loadHomePageData() {
  await connectToDB();

  const [products, categories, settings, homeArticles] = await Promise.all([
    ProductModel.find({})
      .select(HOME_PRODUCT_FIELDS)
      .sort({ _id: -1 })
      .populate("category", "title slug")
      .lean(),
    CategoryModel.find({ isActive: { $ne: false } })
      .sort({ title: 1 })
      .select("title slug icon parent isActive")
      .lean(),
    SiteSettingModel.findOne({ key: "home" }).select("-__v").lean(),
    listArticles({ limit: 6 }),
  ]);

  const latestProducts = products.slice(0, 8).map(pickProduct);

  const amazingProducts = products
    .filter((item) => (item.discount || 0) > 0)
    .sort(
      (a, b) =>
        (b.discount || 0) - (a.discount || 0) || (b.score || 0) - (a.score || 0)
    )
    .slice(0, 12)
    .map(pickProduct);

  const bestSellers = [...products]
    .sort(
      (a, b) =>
        commentCount(b) - commentCount(a) ||
        (b.score || 0) - (a.score || 0) ||
        byNewestId(a, b)
    )
    .slice(0, 12)
    .map(pickProduct);

  const popularCoffees = [...products]
    .sort(
      (a, b) => (b.score || 0) - (a.score || 0) || byNewestId(a, b)
    )
    .slice(0, 12)
    .map(pickProduct);

  const navCategories = categories.map((item) => ({
    _id: String(item._id),
    title: item.title,
    slug: item.slug,
    icon: item.icon,
    isActive: item.isActive !== false,
    parent: item.parent ? String(item.parent) : null,
  }));

  const brands = navCategories.filter((item) => !item.parent).slice(0, 12);

  return {
    latestProducts,
    amazingProducts,
    bestSellers,
    popularCoffees,
    brands,
    navCategories,
    home: normalizeHomeSettings(settings),
    homeArticles,
  };
}

export const getHomePageData = cache(async () => {
  const now = Date.now();
  if (memory.data && memory.expires > now) return memory.data;
  const data = await loadHomePageData();
  memory = { data, expires: now + HOME_TTL_MS };
  return data;
});
