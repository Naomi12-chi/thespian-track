const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    production: { type: mongoose.Schema.Types.ObjectId, ref: "Production", required: true, index: true },
    rehearsal: { type: mongoose.Schema.Types.ObjectId, ref: "Rehearsal", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["present", "absent"], required: true },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    autoMarked: { type: Boolean, default: false },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

attendanceSchema.index({ rehearsal: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
