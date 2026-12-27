import connectToDB from "@/lib/db/connect";
import ProductModel from "@/lib/db/models/Product";
import CategoryModel from "@/lib/db/models/Category";

const SORTS = {
  newest: { _id: -1 },
  cheapest: { price: 1 },
  expensive: { price: -1 },
  score: { score: -1 },
  name: { name: 1 },
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parentIdOf = (parent) => {
  if (!parent) return null;
  return String(parent._id || parent);
};

async function resolveCategory(slug, categoryId) {
  if (!slug && !categoryId) return { ids: null, category: null, missing: false };

  const category = categoryId
    ? await CategoryModel.findById(categoryId).lean()
    : await CategoryModel.findOne({ slug }).lean();

  if (!category) return { ids: [], category: null, missing: true };

  const all = await CategoryModel.find({}).lean();
  const ids = [category._id];
  const walk = (parentId) => {
    all.forEach((item) => {
      if (parentIdOf(item.parent) === String(parentId)) {
        ids.push(item._id);
        walk(item._id);
      }
    });
  };
  walk(category._id);

  return { ids, category, missing: false };
}

export async function getShopData(raw = {}) {
  await connectToDB();

  const page = Math.max(1, parseInt(raw.page, 10) || 1);
  const limit = Math.min(24, Math.max(8, parseInt(raw.limit, 10) || 12));
  const q = String(raw.q || "").trim();
  const sortKey = SORTS[raw.sort] ? raw.sort : "score";
  const minPrice =
    raw.minPrice !== undefined && raw.minPrice !== ""
      ? Number(raw.minPrice)
      : null;
  const maxPrice =
    raw.maxPrice !== undefined && raw.maxPrice !== ""
      ? Number(raw.maxPrice)
      : null;
  const smell = String(raw.smell || "").trim();
  const suitableFor = String(raw.suitableFor || "").trim();
  const tag = String(raw.tag || "").trim();
  const inStock = raw.inStock === "1" || raw.inStock === "true";

  const { ids: categoryIds, category, missing } = await resolveCategory(
    raw.slug,
    raw.category
  );

  if (missing) {
    return { missing: true };
  }

  const filter = {};
  if (categoryIds?.length) filter.category = { $in: categoryIds };

  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { name: rx },
      { shortDescription: rx },
      { longDescription: rx },
      { tags: rx },
      { smell: rx },
    ];
  }

  if (minPrice !== null && !Number.isNaN(minPrice)) {
    filter.price = { ...(filter.price || {}), $gte: minPrice };
  }
  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    filter.price = { ...(filter.price || {}), $lte: maxPrice };
  }
  if (smell) filter.smell = smell;
  if (suitableFor) filter.suitableFor = suitableFor;
  if (tag) filter.tags = tag;
  if (inStock) filter.stock = { $gt: 0 };

  const skip = (page - 1) * limit;

  const [products, total, featured] = await Promise.all([
    ProductModel.find(filter)
      .select("name price discount img stock score category tags")
      .sort(SORTS[sortKey])
      .skip(skip)
      .limit(limit)
      .populate("category", "title slug")
      .lean(),
    ProductModel.countDocuments(filter),
    ProductModel.find({})
      .sort({ score: -1, _id: -1 })
      .limit(8)
      .select("name price img score discount")
      .lean(),
  ]);

  const facetBase = {};
  if (categoryIds?.length) facetBase.category = { $in: categoryIds };
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    facetBase.$or = [
      { name: rx },
      { shortDescription: rx },
      { tags: rx },
      { smell: rx },
    ];
  }

  const [facetProducts, allCats] = await Promise.all([
    ProductModel.find(facetBase, "price smell suitableFor tags category").lean(),
    CategoryModel.find(
      { isActive: { $ne: false } },
      "title slug parent icon"
    )
      .sort({ title: 1 })
      .lean(),
  ]);

  let priceMin = 0;
  let priceMax = 0;
  const smellMap = {};
  const suitableMap = {};
  const tagMap = {};
  const catCount = {};

  facetProducts.forEach((item) => {
    const price = Number(item.price) || 0;
    if (!priceMin || price < priceMin) priceMin = price;
    if (price > priceMax) priceMax = price;
    if (item.smell) smellMap[item.smell] = (smellMap[item.smell] || 0) + 1;
    if (item.suitableFor) {
      suitableMap[item.suitableFor] = (suitableMap[item.suitableFor] || 0) + 1;
    }
    (item.tags || []).forEach((label) => {
      const value = String(label || "").trim();
      if (value) tagMap[value] = (tagMap[value] || 0) + 1;
    });
    const cid = item.category ? String(item.category._id || item.category) : "";
    if (cid) catCount[cid] = (catCount[cid] || 0) + 1;
  });

  return {
    missing: false,
    products,
    featured,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    limit,
    sort: sortKey,
    category,
    facets: {
      price: { min: priceMin, max: priceMax },
      smells: Object.entries(smellMap)
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count),
      suitableFor: Object.entries(suitableMap)
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count),
      tags: Object.entries(tagMap)
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 16),
      categories: allCats.map((item) => ({
        ...item,
        count: catCount[String(item._id)] || 0,
      })),
    },
    filters: {
      q,
      minPrice: minPrice !== null && !Number.isNaN(minPrice) ? minPrice : "",
      maxPrice: maxPrice !== null && !Number.isNaN(maxPrice) ? maxPrice : "",
      smell,
      suitableFor,
      tag,
      inStock,
      slug: raw.slug || category?.slug || "",
    },
  };
}
