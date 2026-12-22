import db from "../config/db.js";

// GET /api/activities?type=event
// GET /api/activities?type=workshop

export const getActivities = async (req, res) => {
    try {
        const { type } = req.query;

        // Validate activity type
        if (!["event", "workshop"].includes(type)) {
            return res.status(400).json({
                message: "Invalid activity type. Type must be 'event' or 'workshop'."
            });
        }

        // Retrieve activities based on their type
        const [activities] = await db.query(
            "SELECT * FROM activities WHERE type = ? ORDER BY date ASC",
            [type]
        );

        return res.status(200).json(activities);

    } catch (error) {
        console.error("Error fetching activities:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};