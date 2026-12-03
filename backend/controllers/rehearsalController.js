const Rehearsal = require("../models/Rehearsal");
const asyncHandler = require("../utils/asyncHandler");
const ProductionMember = require("../models/ProductionMember");

const createRehearsal = asyncHandler(async (req, res) => {
  const { title, description, venue, startTime, endTime } = req.body;

  if (!title || !venue || !startTime || !endTime) {
    return res
      .status(400)
      .json({ message: "Title, venue, startTime and endTime are required" });
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end <= start
  ) {
    return res
      .status(400)
      .json({
        message: "Provide valid dates; endTime must be after startTime",
      });
  }

  const rehearsal = await Rehearsal.create({
    production: req.production._id,
    title,
    description,
    venue,
    startTime: start,
    endTime: end,
    createdBy: req.user._id,
  });

  res.status(201).json({ message: "Rehearsal created", rehearsal });
});

const listRehearsals = asyncHandler(async (req, res) => {
  const rehearsals = await Rehearsal.find({ production: req.production._id })
    .populate("createdBy", "name")
    .sort({ startTime: 1 });

  res.json({ rehearsals });
});

const getRehearsal = asyncHandler(async (req, res) => {
  const rehearsal = await Rehearsal.findOne({
    _id: req.params.rehearsalId,
    production: req.production._id,
  }).populate("createdBy", "name");

  if (!rehearsal)
    return res.status(404).json({ message: "Rehearsal not found" });
  res.json({ rehearsal });
});

const updateRehearsal = asyncHandler(async (req, res) => {
  const rehearsal = await Rehearsal.findOne({
    _id: req.params.rehearsalId,
    production: req.production._id,
  });
  if (!rehearsal)
    return res.status(404).json({ message: "Rehearsal not found" });

  const allowed = [
    "title",
    "description",
    "venue",
    "startTime",
    "endTime",
    "status",
  ];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) rehearsal[field] = req.body[field];
  });

  if (
    rehearsal.startTime &&
    rehearsal.endTime &&
    rehearsal.endTime <= rehearsal.startTime
  ) {
    return res.status(400).json({ message: "endTime must be after startTime" });
  }

  await rehearsal.save();
  res.json({ message: "Rehearsal updated", rehearsal });
});

const deleteRehearsal = asyncHandler(async (req, res) => {
  const rehearsal = await Rehearsal.findOneAndDelete({
    _id: req.params.rehearsalId,
    production: req.production._id,
  });
  if (!rehearsal)
    return res.status(404).json({ message: "Rehearsal not found" });

  await require("../models/Attendance").deleteMany({
    rehearsal: rehearsal._id,
  });
  res.json({ message: "Rehearsal deleted" });
});


const getMyRehearsalCount = asyncHandler(async (req, res) => {
  const memberships = await ProductionMember.find({
    user: req.user._id,
  }).select("production");

  const productionIds = memberships.map((membership) => membership.production);

  const totalRehearsals = await Rehearsal.countDocuments({
    production: { $in: productionIds },
  });

  res.json({ totalRehearsals });
});

const getMyUpcomingRehearsalsCount = asyncHandler(async (req, res) => {
  const memberships = await ProductionMember.find({
    user: req.user._id,
  }).select("production");

  const productionIds = memberships.map((membership) => membership.production);

  const now = new Date();
  const upcomingRehearsals = await Rehearsal.countDocuments({
    production: { $in: productionIds },
    status: "scheduled",
    startTime: { $gte: now },
  });

  res.json({ upcomingRehearsals });
});

const getMyAttendanceRate = asyncHandler(async (req, res) => {
  const memberships = await ProductionMember.find({
    user: req.user._id,
  }).select("production");

  const productionIds = memberships.map((membership) => membership.production);

  if (productionIds.length === 0) {
    return res.json({ attendanceRate: "0%" });
  }

  const Attendance = require("../models/Attendance");
  const Rehearsal = require("../models/Rehearsal");

  const rehearsals = await Rehearsal.find({ production: { $in: productionIds } }).select("_id");
  const rehearsalIds = rehearsals.map((r) => r._id);

  if (rehearsalIds.length === 0) {
    return res.json({ attendanceRate: "0%" });
  }

  const attendanceRecords = await Attendance.find({
    rehearsal: { $in: rehearsalIds },
    user: req.user._id,
  });

  const totalRehearsals = rehearsalIds.length;
  const attendedCount = attendanceRecords.filter((r) => r.status === "present").length;
  const rate = totalRehearsals > 0 ? Math.round((attendedCount / totalRehearsals) * 100) : 0;

  res.json({ attendanceRate: `${rate}%` });
});

module.exports = {
  createRehearsal,
  listRehearsals,
  getRehearsal,
  updateRehearsal,
  deleteRehearsal,
  getMyRehearsalCount,
  getMyUpcomingRehearsalsCount,
  getMyAttendanceRate
};
