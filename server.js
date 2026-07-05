const express = require("express");
const dotenv = require("dotenv");
const pool = require("./config/db");


const authRoutes=require("./routes/authRoutes");

dotenv.config();

const app = express();

app.use(express.json());

app.use("/api/auth",authRoutes);

const PORT = process.env.PORT || 3000;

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