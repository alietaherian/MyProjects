const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "home",
    },
    amazingActive: {
      type: Boolean,
      default: false,
    },
    amazingEndsAt: {
      type: Date,
      default: null,
    },
    showLatest: {
      type: Boolean,
      default: true,
    },
    showAmazing: {
      type: Boolean,
      default: true,
    },
    showSales: {
      type: Boolean,
      default: true,
    },
    showPopular: {
      type: Boolean,
      default: true,
    },
    showBrands: {
      type: Boolean,
      default: true,
    },
    announceActive: {
      type: Boolean,
      default: true,
    },
    announceText: {
      type: String,
      default: "",
    },
    announceHighlight: {
      type: String,
      default: "",
    },
    announceHref: {
      type: String,
      default: "/category",
    },
    announceTone: {
      type: String,
      enum: ["forest", "wine"],
      default: "forest",
    },
    announceTimerActive: {
      type: Boolean,
      default: false,
    },
    announceEndsAt: {
      type: Date,
      default: null,
    },
    announceHideWhenExpired: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

if (mongoose.models.SiteSetting) {
  delete mongoose.models.SiteSetting;
}

module.exports = mongoose.model("SiteSetting", schema);
