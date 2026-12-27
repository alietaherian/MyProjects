const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    date: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
    },
    tag: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      default: "گت کافی",
      trim: true,
    },
    img: {
      type: String,
      required: true,
    },
    body: {
      type: [String],
      required: true,
    },
    day: { type: Number, required: true },
    month: { type: String, required: true },
    year: { type: Number, required: true },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const model = mongoose.models.Article || mongoose.model("Article", schema);

export default model;
