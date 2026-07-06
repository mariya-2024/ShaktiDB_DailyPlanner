const pool = require("../config/db");

const addPlannerTask = async (req, res) => {

    try {

        const { plan_date, task_time, task_name } = req.body;

        if (!plan_date || !task_time || !task_name) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        await pool.query(
            `INSERT INTO planner_tasks
            (user_id, plan_date, task_time, task_name)
            VALUES($1,$2,$3,$4)`,
            [
                req.user.id,
                plan_date,
                task_time,
                task_name
            ]
        );

        res.status(201).json({
            message: "Planner Task Added"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const getPlannerTasks = async (req, res) => {

    try {

        const { date } = req.params;

        const tasks = await pool.query(

            `SELECT *
             FROM planner_tasks
             WHERE user_id=$1
             AND plan_date=$2
             ORDER BY task_time`,

            [req.user.id, date]

        );

        res.json(tasks.rows);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const updatePlannerTask = async (req, res) => {
    try {

        const { id } = req.params;
        const { plan_date, task_time, task_name } = req.body;

        if (!plan_date || !task_time || !task_name) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const result = await pool.query(
            `UPDATE planner_tasks
             SET plan_date = $1,
                 task_time = $2,
                 task_name = $3
             WHERE id = $4
             AND user_id = $5
             RETURNING *`,
            [
                plan_date,
                task_time,
                task_name,
                id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Planner Task Updated",
            task: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }
};

const completePlannerTask = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(

            `UPDATE planner_tasks
             SET completed = TRUE
             WHERE id = $1
             AND user_id = $2
             RETURNING *`,

            [
                id,
                req.user.id
            ]

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Task not found"
            });

        }

        res.json({
            message: "Task Marked Completed",
            task: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const deletePlannerTask = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(

            `DELETE FROM planner_tasks
             WHERE id = $1
             AND user_id = $2
             RETURNING *`,

            [
                id,
                req.user.id
            ]

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Task not found"
            });

        }

        res.json({
            message: "Planner Task Deleted"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

module.exports={
    addPlannerTask,
    getPlannerTasks,
    updatePlannerTask,
    completePlannerTask,
    deletePlannerTask
};