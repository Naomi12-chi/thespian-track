const Attendance = require("../models/Attendance");
const Rehearsal = require("../models/Rehearsal");
const ProductionMember = require("../models/ProductionMember");
const asyncHandler = require("../utils/asyncHandler");

// Attendance opens at the scheduled rehearsal start and closes 20 minutes later.
const ATTENDANCE_WINDOW_MINUTES = 20;

const finalizeUnmarkedAttendance = async (rehearsal, productionId) => {
  const closesAt = new Date(
    new Date(rehearsal.startTime).getTime() + ATTENDANCE_WINDOW_MINUTES * 60 * 1000,
  );
  if (Date.now() <= closesAt.getTime()) return;

  const members = await ProductionMember.find({ production: productionId }).select("user");
  if (!members.length) return;

  const existing = await Attendance.find({ rehearsal: rehearsal._id }).select("user");
  const markedIds = new Set(existing.map((item) => String(item.user)));
  const missing = members
    .filter((member) => !markedIds.has(String(member.user)))
    .map((member) => ({
      production: productionId,
      rehearsal: rehearsal._id,
      user: member.user,
      status: "absent",
      autoMarked: true,
      note: "Automatically marked absent after the attendance window closed.",
    }));

  if (missing.length) {
    await Attendance.insertMany(missing, { ordered: false }).catch((error) => {
      // A concurrent request may have inserted the same unique rehearsal/user pair.
      if (error.code !== 11000 && !error.writeErrors?.every((item) => item.code === 11000)) throw error;
    });
  }
};

const markAttendance = asyncHandler(async (req, res) => {
  const { rehearsalId, records } = req.body;
  if (!rehearsalId || !Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ message: "rehearsalId and a non-empty records array are required" });
  }

  const rehearsal = await Rehearsal.findOne({ _id: rehearsalId, production: req.production._id });
  if (!rehearsal) return res.status(404).json({ message: "Rehearsal not found in this production" });

  const opensAt = new Date(rehearsal.startTime).getTime();
  const closesAt = opensAt + ATTENDANCE_WINDOW_MINUTES * 60 * 1000;
  const now = Date.now();
  if (now < opensAt || now > closesAt) {
    return res.status(403).json({
      message: `Attendance can only be marked from the rehearsal start time until ${ATTENDANCE_WINDOW_MINUTES} minutes later.`,
      opensAt: new Date(opensAt),
      closesAt: new Date(closesAt),
    });
  }

  const validStatuses = ["present", "absent"];
  const memberIds = new Set(
    (await ProductionMember.find({ production: req.production._id }).select("user"))
      .map((member) => String(member.user)),
  );
  const results = [];

  for (const record of records) {
    if (!record.userId || !validStatuses.includes(record.status)) {
      return res.status(400).json({ message: "Each record needs userId and status must be present or absent" });
    }
    if (!memberIds.has(String(record.userId))) {
      return res.status(400).json({ message: `User ${record.userId} is not a member of this production` });
    }

    const saved = await Attendance.findOneAndUpdate(
      { rehearsal: rehearsalId, user: record.userId },
      { $set: {
        production: req.production._id,
        status: record.status,
        note: record.note || "",
        markedBy: req.user._id,
        autoMarked: false,
      } },
      { new: true, upsert: true, runValidators: true },
    );
    results.push(saved);
  }

  res.json({ message: "Attendance saved", records: results });
});

const getRehearsalAttendance = asyncHandler(async (req, res) => {
  const rehearsal = await Rehearsal.findOne({ _id: req.params.rehearsalId, production: req.production._id });
  if (!rehearsal) return res.status(404).json({ message: "Rehearsal not found" });

  await finalizeUnmarkedAttendance(rehearsal, req.production._id);
  const [records, members] = await Promise.all([
    Attendance.find({ rehearsal: rehearsal._id })
      .populate("user", "name email")
      .populate("markedBy", "name"),
    ProductionMember.find({ production: req.production._id })
      .populate("user", "name email")
      .sort({ createdAt: 1 }),
  ]);

  res.json({ rehearsal, records, members, attendanceWindowMinutes: ATTENDANCE_WINDOW_MINUTES });
});

const getMyAttendance = asyncHandler(async (req, res) => {
  const rehearsals = await Rehearsal.find({ production: req.production._id });
  await Promise.all(rehearsals.map((rehearsal) => finalizeUnmarkedAttendance(rehearsal, req.production._id)));

  const records = await Attendance.find({ production: req.production._id, user: req.user._id })
    .populate("rehearsal", "title startTime endTime venue")
    .populate("markedBy", "name")
    .sort({ createdAt: -1 });
  res.json({ records });
});

module.exports = { markAttendance, getRehearsalAttendance, getMyAttendance };
