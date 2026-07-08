const pool=require("../config/db");

const addTodo = async (req, res) => {

    try {

        const { task_name } = req.body;

        if (!task_name) {
            return res.status(400).json({
                message: "Task name is required"
            });
        }

        const result = await pool.query(

            `INSERT INTO todos(user_id, task_name)

             VALUES($1,$2)

             RETURNING *`,

            [
                req.user.id,
                task_name
            ]

        );

        res.status(201).json({
            message: "Todo Added",
            todo: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const getTodos = async (req, res) => {

    try {

        const result = await pool.query(

            `SELECT *

             FROM todos

             WHERE user_id=$1

             ORDER BY created_at DESC`,

            [req.user.id]

        );

        res.json(result.rows);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const updateTodo = async (req, res) => {

    try {

        const { id } = req.params;
        const { task_name } = req.body;

        if (!task_name) {

            return res.status(400).json({
                message: "Task name is required"
            });

        }

        const result = await pool.query(

            `UPDATE todos

             SET task_name=$1

             WHERE id=$2

             AND user_id=$3

             RETURNING *`,

            [
                task_name,
                id,
                req.user.id
            ]

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Todo not found"
            });

        }

        res.json({

            message: "Todo Updated",

            todo: result.rows[0]

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            message: "Server Error"

        });

    }

};

const completeTodo = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(

            `UPDATE todos

             SET completed=TRUE

             WHERE id=$1

             AND user_id=$2

             RETURNING *`,

            [
                id,
                req.user.id
            ]

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Todo not found"
            });

        }

        res.json({

            message: "Todo Completed",

            todo: result.rows[0]

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

const deleteTodo = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(

            `DELETE FROM todos

             WHERE id=$1

             AND user_id=$2

             RETURNING *`,

            [
                id,
                req.user.id
            ]

        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Todo not found"
            });

        }

        res.json({
            message: "Todo Deleted"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server Error"
        });

    }

};

module.exports = {
    addTodo,
    getTodos,
    updateTodo,
    completeTodo,
    deleteTodo
};