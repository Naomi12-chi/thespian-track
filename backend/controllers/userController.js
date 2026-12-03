const bcrypt = require("bcryptjs");
const User = require("../models/User");
const ProductionMember = require("../models/ProductionMember");
const asyncHandler = require("../utils/asyncHandler");

const getMyProfile = asyncHandler(async (req, res) => {
    res.json({ user: req.user });
});

const updateMyProfile = asyncHandler(async (req, res) => {
    const allowed = ["name", "level", "department"];
    allowed.forEach((field) => {
        if (req.body[field] !== undefined) req.user[field] = req.body[field];
    });

    await req.user.save();
    res.json({ message: "Profile updated", user: req.user });
});

const getMyProductions = asyncHandler(async (req, res) => {
    const memberships = await ProductionMember.find({ user: req.user._id })
        .populate("production")
        .sort({ createdAt: -1 });

    res.json({ productions: memberships });
});

const createLecturer = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 8) {
        return res.status(400).json({
            message: "Name, email and a password of at least 8 characters are required"
        });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) {
        return res.status(409).json({ message: "Email already exists" });
    }

    const user = await User.create({
        name,
        email: normalizedEmail,
        password: await bcrypt.hash(password, 12),
        systemRole: "lecturer"
    });

    res.status(201).json({
        message: "Lecturer account created",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            systemRole: user.systemRole
        }
    });
});

const changeSystemRole = asyncHandler(async (req, res) => {
    const { systemRole } = req.body;
    const allowed = ["student", "lecturer", "superAdmin"];

    if (!allowed.includes(systemRole)) {
        return res.status(400).json({ message: "Invalid system role" });
    }

    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.systemRole = systemRole;
    await user.save();

    res.json({
        message: "System role updated",
        user: { id: user._id, name: user.name, email: user.email, systemRole: user.systemRole }
    });
});

const listUsers = asyncHandler(async (req, res) => {
    const users = await User.find().select("name email systemRole level isActive");
    res.json({ users });
});

const setUserActiveStatus = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isActive = Boolean(req.body.isActive);
    await user.save();

    res.json({ message: "User status updated", isActive: user.isActive });
});

module.exports = {
    getMyProfile, updateMyProfile, getMyProductions,
    createLecturer, changeSystemRole, listUsers, setUserActiveStatus
};
