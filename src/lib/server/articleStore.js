import { cache } from "react";
import connectToDB from "@/lib/db/connect";
import ArticleModel from "@/lib/db/models/Article";
import { ARTICLES } from "@/data/articles";

const LIST_FIELDS =
  "slug title excerpt tag author img day month year comments createdAt";
const LIST_TTL_MS = 60_000;

export const toPublic = (doc, { list = false } = {}) => {
  const item = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const comments = Array.isArray(item.comments) ? item.comments : [];
  return {
    _id: item._id ? String(item._id) : undefined,
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    tag: item.tag,
    author: item.author || "گت کافی",
    img: item.img,
    day: item.day,
    month: item.month,
    year: item.year,
    createdAt: item.createdAt,
    comments: list ? comments.length : comments,
    ...(list ? {} : { body: Array.isArray(item.body) ? item.body : [] }),
  };
};

let seeding = null;
let knownNonEmpty = false;
let listMemo = { key: "", data: null, ts: 0 };

export const invalidateArticleCache = () => {
  listMemo = { key: "", data: null, ts: 0 };
};

const seedIfEmpty = async () => {
  if (knownNonEmpty) return;
  const exists = await ArticleModel.exists({});
  if (exists) {
    knownNonEmpty = true;
    return;
  }
  if (seeding) {
    await seeding;
    return;
  }
  seeding = ArticleModel.insertMany(
    ARTICLES.map((article, index) => ({
      ...article,
      createdAt: new Date(Date.now() - (ARTICLES.length - index) * 86400000),
    }))
  );
  try {
    await seeding;
    knownNonEmpty = true;
  } catch (err) {
    if (err?.code !== 11000) throw err;
    knownNonEmpty = true;
  } finally {
    seeding = null;
  }
};

const listFromSeed = (limit) => {
  const rows = typeof limit === "number" && limit > 0 ? ARTICLES.slice(0, limit) : ARTICLES;
  return rows.map((item) => toPublic(item, { list: true }));
};

export const listArticles = cache(async (options = {}) => {
  const limit = Number(options.limit) > 0 ? Number(options.limit) : 0;
  const key = String(limit || "all");
  if (listMemo.key === key && Date.now() - listMemo.ts < LIST_TTL_MS) {
    return listMemo.data;
  }
  try {
    await connectToDB();
    await seedIfEmpty();
    let query = ArticleModel.find({}).select(LIST_FIELDS).sort({ createdAt: -1 });
    if (limit) query = query.limit(limit);
    const docs = await query.lean();
    if (docs.length) {
      knownNonEmpty = true;
      const data = docs.map((doc) => toPublic(doc, { list: true }));
      listMemo = { key, data, ts: Date.now() };
      return data;
    }
  } catch (err) {
    console.error("listArticles:", err);
  }
  return listFromSeed(limit);
});

export const getArticleBySlug = cache(async (slug) => {
  try {
    await connectToDB();
    await seedIfEmpty();
    const doc = await ArticleModel.findOne({ slug }).lean();
    if (doc) return toPublic(doc);
  } catch (err) {
    console.error("getArticleBySlug:", err);
  }
  return ARTICLES.find((item) => item.slug === slug) || null;
});

export const getRelatedArticlesBySlug = async (slug, limit = 3) => {
  try {
    await connectToDB();
    await seedIfEmpty();
    const docs = await ArticleModel.find({ slug: { $ne: slug } })
      .select(LIST_FIELDS)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    if (docs.length) return docs.map((doc) => toPublic(doc, { list: true }));
  } catch (err) {
    console.error("getRelatedArticlesBySlug:", err);
  }
  return ARTICLES.filter((item) => item.slug !== slug)
    .slice(0, limit)
    .map((item) => toPublic(item, { list: true }));
};
