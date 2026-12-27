const mongoose = require("mongoose");

const schema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
        },
        description: {
            type: String,
            default: "",
        },
        icon: {
            type: String,
            default: "",
        },
        parent: {
            type: mongoose.Types.ObjectId,
            ref: "Category",
            default: null,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

schema.index({ isActive: 1, parent: 1, title: 1 });

const model = mongoose.models.Category || mongoose.model("Category", schema);

export default model;