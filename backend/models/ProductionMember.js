const mongoose = require("mongoose");

const productionMemberSchema = new mongoose.Schema(
  {
    production: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Production",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "director", "stageManager", "student"],
      default: "student",
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

productionMemberSchema.index({ production: 1, user: 1 }, { unique: true });

const ProductionMember = mongoose.model(
  "ProductionMember",
  productionMemberSchema,
);

module.exports = ProductionMember;
