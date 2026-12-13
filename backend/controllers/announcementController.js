const Announcement = require("../models/Announcement");
const ProductionMember = require("../models/ProductionMember");
const asyncHandler = require("../utils/asyncHandler");

const createAnnouncement = asyncHandler(async (req, res) => {
    const { title, message, pinned } = req.body;

    if (!title || !message) {
        return res.status(400).json({ message: "Title and message are required" });
    }

    const announcement = await Announcement.create({
        production: req.production._id,
        title,
        message,
        pinned: Boolean(pinned),
        createdBy: req.user._id
    });

    res.status(201).json({ message: "Announcement created", announcement });
});

const listAnnouncements = asyncHandler(async (req, res) => {
    const announcements = await Announcement.find({ production: req.production._id })
        .populate("createdBy", "name")
        .sort({ pinned: -1, createdAt: -1 });

    res.json({ announcements });
});

const updateAnnouncement = asyncHandler(async (req, res) => {
    const announcement = await Announcement.findOne({
        _id: req.params.announcementId,
        production: req.production._id
    });
    if (!announcement) return res.status(404).json({ message: "Announcement not found" });

    ["title", "message", "pinned"].forEach((field) => {
        if (req.body[field] !== undefined) announcement[field] = req.body[field];
    });

    await announcement.save();
    res.json({ message: "Announcement updated", announcement });
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
    const announcement = await Announcement.findOneAndDelete({
        _id: req.params.announcementId,
        production: req.production._id
    });
    if (!announcement) return res.status(404).json({ message: "Announcement not found" });

    res.json({ message: "Announcement deleted" });
});

const getAnnouncementById = asyncHandler(async (req, res) => {
    const announcement = await Announcement.findOne({
        _id: req.params.announcementId,
        production: req.production._id
    })
        .populate("createdBy", "name");

    if (!announcement) return res.status(404).json({ message: "Announcement not found" });

    res.json({ announcement });
});

const getMyAnnouncements = asyncHandler(async (req, res) => {
    const memberships = await ProductionMember.find({
        user: req.user._id
    }).select("production");

    const productionIds = memberships.map(
        (membership) => membership.production
    );

    const announcements = await Announcement.find({
        production: { $in: productionIds }
    })
        .populate("createdBy", "name")
        .sort({ pinned: -1, createdAt: -1 });

    res.json({ announcements });
});

module.exports = { createAnnouncement, listAnnouncements, updateAnnouncement, deleteAnnouncement, getAnnouncementById, getMyAnnouncements };
