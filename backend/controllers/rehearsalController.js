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

module.exports = {
  createRehearsal,
  listRehearsals,
  getRehearsal,
  updateRehearsal,
  deleteRehearsal,
  getMyRehearsalCount
};
