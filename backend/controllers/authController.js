const bcrypt = require("bcryptjs");
const User = require("../models/User");
const createToken = require("../utils/createToken");
const asyncHandler = require("../utils/asyncHandler");

const register = asyncHandler(async (req, res) => {
   
    const { name, email, password, level } = req.body;
     

    if (!name || !email || !password) {
        return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
        return res.status(409).json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        level,
        systemRole: "student"
    });

    const token = createToken(user._id);

    res.status(201).json({
        message: "Account created successfully",
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            systemRole: user.systemRole,
            level: user.level
        }
    });
});

const login = asyncHandler(async (req, res) => {
    console.log("ran")
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

    if (!user || !user.isActive || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = createToken(user._id);

    res.json({
        message: "Login successful",
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            systemRole: user.systemRole,
            level: user.level
        }
    });
    
});

const me = asyncHandler(async (req, res) => {
    res.json({ user: req.user });
});

module.exports = { register, login, me };
