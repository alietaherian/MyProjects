const mongoose = require("mongoose");

const checkoutSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Types.ObjectId,
            ref: "User",
            default: null,
        },
        order: {
            type: mongoose.Types.ObjectId,
            ref: "Order",
        },
        totalPrice: {
            type: Number,
            required: true,
        },
        authority: {
            type: String,
            required: true,
            unique: true,
        },
        refID: {
            type: String,
            unique: true,
            sparse: true,
        },
        status: {
            type: String,
            enum: ["pending", "paid", "failed", "cancelled"],
            default: "pending",
        },
        paidAt: Date,
        shipping: {
            type: Number,
            default: 0,
        },
        orderCode: {
            type: String,
            sparse: true,
        },
        orderStatus: {
            type: String,
            enum: ["requested", "reviewing", "approved", "preparing", "shipped"],
            default: "requested",
        },
        customer: {
            name: String,
            phone: String,
            email: String,
            state: String,
            city: String,
            postalCode: String,
            address: String,
        },
        items: [
            {
                productId: {
                    type: mongoose.Types.ObjectId,
                    ref: "Product",
                    required: true,
                },
                count: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                name: String,
                price: Number,
                img: String,
            },
        ],
    },
    { timestamps: true }
);

if (mongoose.models.Checkout) {
    delete mongoose.models.Checkout;
}

module.exports = mongoose.model("Checkout", checkoutSchema);