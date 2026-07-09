const pool = require("../config/db");

const saveReflection = async (req, res) => {

    try {

        console.log(req.body);

        const { reflection_date, reflection } = req.body;

        if (!reflection_date || !reflection) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const result = await pool.query(

            `INSERT INTO reflections
             (user_id, reflection_date, reflection)
             VALUES($1,$2,$3)
             ON CONFLICT (user_id, reflection_date)
             DO UPDATE SET
                reflection = EXCLUDED.reflection,
                updated_at = NOW()
             RETURNING *`,

            [
                req.user.id,
                reflection_date,
                reflection
            ]

        );

        res.status(200).json({
            message: "Reflection Saved",
            reflection: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const getReflection = async (req, res) => {

    try {

        const { date } = req.params;

        const result = await pool.query(

            `SELECT *
             FROM reflections
             WHERE user_id=$1
             AND reflection_date=$2`,

            [req.user.id, date]

        );

        if (result.rows.length === 0) {
            return res.json(null);
        }

        res.json(result.rows[0]);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

module.exports = {
    saveReflection,
    getReflection
};