import db from "../config/db.js";

// POST /api/registrations
// Register an authenticated user for a workshop

export const registerForWorkshop = async (req, res) => {
    try {
        const { activity_id } = req.body;
        const user_id = req.user.id;

        // 1. Validate activity ID
        if (!Number.isInteger(activity_id) || activity_id <= 0) {            return res.status(400).json({
                message: "Invalid activity ID"
            });
        }

        // 2. Check if the activity exists
        const [activities] = await db.query(
            "SELECT id, type FROM activities WHERE id = ?",
            [activity_id]
        );

        if (activities.length === 0) {
            return res.status(404).json({
                message: "Activity does not exist"
            });
        }

        // 3. Check that the activity is a workshop
        if (activities[0].type !== "workshop") {
            return res.status(400).json({
                message: "You can only register for workshops"
            });
        }

        // 4. Insert the registration
        const [result] = await db.query(
            "INSERT INTO registrations (user_id, activity_id) VALUES (?, ?)",
            [user_id, activity_id]
        );

        // 5. Return success response
        return res.status(201).json({
            message: "Successfully registered for the workshop",
            registration_id: result.insertId,
            activity_id: activity_id
        });

    } catch (error) {
        console.error("Error registering for workshop:", error);

        // Handle duplicate registration
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "You are already registered for this workshop"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// DELETE /api/registrations/:id
// Cancel an authenticated user's registration

export const cancelRegistration = async (req, res) => {
    try {
        const registration_id = Number(req.params.id);
        const user_id = req.user.id;

        // 1. Validate registration ID
        if (!Number.isInteger(registration_id) || registration_id <= 0) {            return res.status(400).json({
                message: "Invalid registration ID"
            });
        }

        // 2. Find the registration
        const [registrations] = await db.query(
            "SELECT user_id FROM registrations WHERE id = ?",
            [registration_id]
        );

        // 3. Check if registration exists
        if (registrations.length === 0) {
            return res.status(404).json({
                message: "Registration does not exist"
            });
        }

        // 4. Verify ownership
        if (registrations[0].user_id !== user_id) {
            return res.status(403).json({
                message: "Registration belongs to another user"
            });
        }

        // 5. Delete the registration
        await db.query(
            "DELETE FROM registrations WHERE id = ? AND user_id = ?",
            [registration_id, user_id]
        );

        return res.status(200).json({
            message: "Registration cancelled successfully"
        });

    } catch (error) {
        console.error("Error cancelling registration:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};