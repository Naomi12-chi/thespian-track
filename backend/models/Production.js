const mongoose = require("mongoose");

const productionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    level: {
      type: String,
      required: true,
      trim: true,
    },
    academicSession: {
      type: String,
      default: "",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["planning", "active", "completed", "archived"],
      default: "planning",
    },
    startDate: Date,
    endDate: Date,
    coverImage: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const Production = mongoose.model("Production", productionSchema);
module.exports = Production;
