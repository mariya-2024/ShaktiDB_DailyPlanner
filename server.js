const express = require("express");
const dotenv = require("dotenv");
const pool = require("./config/db");
const verifyToken = require("./middleware/authMiddleware");
const authRoutes=require("./routes/authRoutes");
const plannerRoutes=require("./routes/plannerRoutes");
const todoRoutes=require("./routes/todoRoutes");

const cors=require("cors");
const reflectionRoutes=require("./routes/reflectionRoutes");


dotenv.config();

const app = express();
app.use(express.json());

app.use(cors())

app.use("/api/reflections",reflectionRoutes);

app.use("/api/auth",authRoutes);

app.use("/api/planner",plannerRoutes);

app.use("/api/todos",todoRoutes);

const PORT = process.env.PORT || 3000;


app.get("/profile", verifyToken, (req, res) => {

    res.json({
        message: "Protected Route",
        user: req.user
    });

});

// Test database connection
app.get("/", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "DayScript Backend Running 🚀",
            databaseTime: result.rows[0].now,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
