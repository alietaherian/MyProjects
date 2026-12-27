const mongoose = require("mongoose");
require("./Comment");
require("./Category"); // برای اطمینان از ثبت مدل دسته‌بندی

const schema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  shortDescription: {
    type: String,
    required: true,
  },
  longDescription: {
    type: String,
    required: true,
  },
  weight: {
    type: Number,
    required: true,
  },
  suitableFor: {
    type: String,
    required: true,
  },
  smell: {
    type: String,
    required: true,
  },
  score: {
    type: Number,
    default: 5,
  },
  tags: {
    type: [String],
    required: true,
  },
  img: {
    type: String,
    required: true,
  },
  images: {
    type: [String],
    default: [],
  },
  category: {
    type: mongoose.Types.ObjectId,
    ref: "Category",
    default: null,
  },
  comments: {
    type: [
      {
        type: mongoose.Types.ObjectId,
        ref: "Comment",
      },
    ],
  },
  stock: {
    type: Number,
    default: 100,
    min: 0,
  },
  discount: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
});

schema.index({ discount: -1, score: -1 });
schema.index({ score: -1, _id: -1 });
schema.index({ category: 1 });

const model = mongoose.models.Product || mongoose.model("Product", schema);

export default model;