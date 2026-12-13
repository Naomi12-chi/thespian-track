const express = require("express");
const path = require("path");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productionRoutes = require("./routes/productionRoutes");
const rehearsalRoutes = require("./routes/rehearsalRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(cors({
    origin: process.env.CLIENT_ORIGIN
        ? process.env.CLIENT_ORIGIN.split(",")
        : true,
    credentials: true
}));
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
    res.json({ message: "Thespian Track API is running" });
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/productions", productionRoutes);
app.use("/productions/:productionId/rehearsals", rehearsalRoutes);
app.use("/productions/:productionId/attendance", attendanceRoutes);
app.use("/productions/:productionId/announcements", announcementRoutes);
app.use("/dashboard", dashboardRoutes);


app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error"
    });
});

module.exports = app;
