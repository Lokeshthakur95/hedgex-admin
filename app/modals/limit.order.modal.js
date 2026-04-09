// models/Order.js
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  admin_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    required: true,
    index: true
  },

  symbol: { type: String, required: true },
  side: { type: String, enum: ["BUY", "SELL"], required: true },
  order_type: { type: String, enum: ["LIMIT"], default: "LIMIT" },

  price: { type: Number, required: true },
  quantity: { type: Number, required: true },

  status: {
    type: String,
    enum: ["OPEN", "EXECUTED", "CANCELLED"],
    default: "OPEN"
  }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
