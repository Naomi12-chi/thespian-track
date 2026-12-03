const requireSystemRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.systemRole)) {
        return res.status(403).json({ message: "You do not have platform permission" });
    }
    next();
};

module.exports = requireSystemRole;
