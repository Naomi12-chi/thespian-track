const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Production = require("../models/Production");
const ProductionMember = require("../models/ProductionMember");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "production-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error("Only image files (jpeg, jpg, png, gif, webp) are allowed"));
  },
});

const createProduction = asyncHandler(async (req, res) => {
  const { title, description, level, academicSession, startDate, endDate } =
    req.body;

  if (!title || !level) {
    return res.status(400).json({ message: "Title and level are required" });
  }

  const coverImage = req.file ? `/uploads/${req.file.filename}` : "";

  const production = await Production.create({
    title,
    description,
    level,
    academicSession,
    startDate,
    endDate,
    coverImage,
    createdBy: req.user._id,
  });

  await ProductionMember.create({
    production: production._id,
    user: req.user._id,
    role: "admin",
    addedBy: req.user._id,
  });

  res.status(201).json({ message: "Production created", production });
});

const getMyProductions = asyncHandler(async (req, res) => {
  if (["lecturer", "superAdmin"].includes(req.user.systemRole)) {
    const productions = await Production.find().sort({ createdAt: -1 });

    return res.json({ productions });
  }

  const memberships = await ProductionMember.find({ user: req.user._id })
    .populate("production")
    .sort({ createdAt: -1 });

  if (memberships.length === 0) {
    return res.status(200).json({
      message: "No production is associated with this account.",
      productions: []
    });
  }

  res.json({
    productions: memberships.map((item) => ({
      ...item.production.toObject(),
      myRole: item.role,
    })),
  });
});

const getProduction = asyncHandler(async (req, res) => {
  const production = await Production.findById(
    req.params.productionId,
  ).populate("createdBy", "name email");

  if (!production)
    return res.status(404).json({ message: "Production not found" });

  if (!["lecturer", "superAdmin"].includes(req.user.systemRole)) {
    const membership = await ProductionMember.findOne({
      production: production._id,
      user: req.user._id,
    });
    if (!membership)
      return res
        .status(403)
        .json({ message: "You are not a member of this production" });
    return res.json({ production, myRole: membership.role });
  }

  res.json({ production });
});

const updateProduction = asyncHandler(async (req, res) => {
  const allowed = [
    "title",
    "description",
    "level",
    "academicSession",
    "status",
    "startDate",
    "endDate",
  ];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.production[field] = req.body[field];
  });

  if (req.file) {
    if (req.production.coverImage) {
      const oldPath = path.join(__dirname, "..", req.production.coverImage);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    req.production.coverImage = `/uploads/${req.file.filename}`;
  }

  await req.production.save();
  res.json({ message: "Production updated", production: req.production });
});

const deleteProduction = asyncHandler(async (req, res) => {
  const productionId = req.production._id;

  if (req.production.coverImage) {
    const imgPath = path.join(__dirname, "..", req.production.coverImage);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  await Promise.all([
    ProductionMember.deleteMany({ production: productionId }),
    require("../models/Rehearsal").deleteMany({ production: productionId }),
    require("../models/Attendance").deleteMany({ production: productionId }),
    require("../models/Announcement").deleteMany({ production: productionId }),
    Production.findByIdAndDelete(productionId),
  ]);

  res.json({ message: "Production and its related records deleted" });
});

const addMember = asyncHandler(async (req, res) => {
  const { userId, email, role = "student" } = req.body;
  const allowedRoles = ["admin", "director", "stageManager", "student"];

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: "Invalid production role" });
  }
  if (!userId && !email) {
    return res.status(400).json({ message: "Provide userId or email" });
  }

  const user = userId
    ? await User.findById(userId)
    : await User.findOne({ email: email.toLowerCase().trim() });

  if (!user || !user.isActive) {
    return res.status(404).json({ message: "Active user not found" });
  }

  const membership = await ProductionMember.findOneAndUpdate(
    { production: req.production._id, user: user._id },
    {
      $set: { role },
      $setOnInsert: { addedBy: req.user._id, joinedAt: new Date() },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).populate("user", "name email systemRole");

  res
    .status(201)
    .json({ message: "Production member added/updated", membership });
});

const listMembers = asyncHandler(async (req, res) => {
  const members = await ProductionMember.find({
    production: req.production._id,
  })
    .populate("user", "name email systemRole level")
    .populate("addedBy", "name")
    .sort({ createdAt: 1 });

  res.json({ members });
});

const updateMemberRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const allowedRoles = ["admin", "director", "stageManager", "student"];

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: "Invalid production role" });
  }

  const membership = await ProductionMember.findOne({
    _id: req.params.memberId,
    production: req.production._id,
  });

  if (!membership)
    return res.status(404).json({ message: "Production membership not found" });

  membership.role = role;
  await membership.save();

  res.json({ message: "Member role updated", membership });
});

const removeMember = asyncHandler(async (req, res) => {
  const membership = await ProductionMember.findOneAndDelete({
    _id: req.params.memberId,
    production: req.production._id,
  });

  if (!membership)
    return res.status(404).json({ message: "Production membership not found" });

  res.json({ message: "Member removed from this production" });
});

module.exports = {
  createProduction,
  getMyProductions,
  getProduction,
  updateProduction,
  deleteProduction,
  addMember,
  listMembers,
  updateMemberRole,
  removeMember,
  upload,
};
