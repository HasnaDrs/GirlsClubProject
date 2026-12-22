import db from "../config/db.js";

// Get the currently logged-in user
export const getMe = async (req, res) => {
    try {
        // 1. Get the authenticated user's ID
        const userId = req.user.id;

        // 2. Find the user in the database
        const [users] = await db.query(
            `SELECT id, email, first_name, last_name,
                    age, phone, major, interest
             FROM users
             WHERE id = ?`,
            [userId]
        );

        // 3. Check whether the user exists
        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // 4. Return the user's information
        return res.status(200).json(users[0]);

    } catch (error) {
        console.error("Get user error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};