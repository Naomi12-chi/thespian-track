const Production = require("../models/Production");
const ProductionMember = require("../models/ProductionMember");
const asyncHandler = require("../utils/asyncHandler");

const checkProductionRole = (...allowedRoles) => asyncHandler(async (req, res, next) => {
    const { productionId } = req.params;

    if (!productionId) {
        return res.status(400).json({ message: "productionId is required" });
    }

    const production = await Production.findById(productionId);
    if (!production) {
        return res.status(404).json({ message: "Production not found" });
    }

    // Platform super admins and lecturers have oversight access.
    if (["superAdmin", "lecturer"].includes(req.user.systemRole)) {
        req.production = production;
        req.membership = null;
        return next();
    }

    const membership = await ProductionMember.findOne({
        production: productionId,
        user: req.user._id
    });

    if (!membership) {
        return res.status(403).json({
            message: "You are not a member of this production"
        });
    }

    if (allowedRoles.length && !allowedRoles.includes(membership.role)) {
        return res.status(403).json({
            message: "You do not have permission for this action in this production"
        });
    }

    req.production = production;
    req.membership = membership;
    next();
});

module.exports = checkProductionRole;
