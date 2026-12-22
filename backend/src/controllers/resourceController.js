import db from "../config/db.js";

// 1. Get all resources
export const getAllResources = async (req, res) => {
    try {
        const [resources] = await db.query(
            "SELECT * FROM resources ORDER BY created_at DESC"
        );

        return res.status(200).json(resources);

    } catch (error) {
        console.error("Error fetching resources:", error);

        return res.status(500).json({
            message: "Server error while fetching resources"
        });
    }
};


// 2. Add a new resource
export const createResource = async (req, res) => {
    try {
        const { title, description, category, resource_url } = req.body;

        // Validate required fields
        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof resource_url !== "string" ||
            !resource_url.trim()
        ) {
            return res.status(400).json({
                message: "Title and resource URL are required"
            });
        }// 400 bad request

        // Get the user ID from the authenticated user
        const user_id = req.user.id;

        // Insert the resource into MySQL
        const [result] = await db.execute(
            `INSERT INTO resources
       (user_id, title, description, category, resource_url)
       VALUES (?, ?, ?, ?, ?)`,
            [
                user_id,
                title.trim(),
                description || null,
                category || null,
                resource_url.trim()
            ]
        );

        // Retrieve the newly created resource
        const [resources] = await db.execute(
            `SELECT id, user_id, title, description, category, resource_url
       FROM resources
       WHERE id = ?`,
            [result.insertId]
        );

        return res.status(201).json({
            message: "Resource added successfully",
            resource: resources[0]
        });

    } catch (error) {
        console.error("Error creating resource:", error);

        return res.status(500).json({
            message: "Server error while creating resource"
        });
    }
};


// 3. Update a resource
export const updateResource = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { title, description, category, resource_url } = req.body;
        const user_id = req.user.id;

        // Validate resource ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid resource ID"
            });
        }

        // Validate required fields
        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof resource_url !== "string" ||
            !resource_url.trim()
        ) {
            return res.status(400).json({
                message: "Title and resource URL are required"
            });
        }

        // Find the resource
        const [resources] = await db.execute(
            "SELECT user_id FROM resources WHERE id = ?",
            [id]
        );

        if (resources.length === 0) {
            return res.status(404).json({
                message: "Resource does not exist"
            });
        }

        // Check resource ownership
        if (resources[0].user_id !== user_id) {
            return res.status(403).json({
                message: "Resource belongs to another user"
            });
        }

        // Update the resource
        await db.execute(
            `UPDATE resources
       SET title = ?, description = ?, category = ?, resource_url = ?
       WHERE id = ? AND user_id = ?`,
            [
                title.trim(),
                description || null,
                category || null,
                resource_url.trim(),
                id,
                user_id
            ]
        );

        return res.status(200).json({
            message: "Resource updated successfully"
        });

    } catch (error) {
        console.error("Error updating resource:", error);

        return res.status(500).json({
            message: "Server error while updating resource"
        });
    }
};


// 4. Delete a resource
export const deleteResource = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const user_id = req.user.id;

        // Validate resource ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid resource ID"
            });
        }

        // Find the resource
        const [resources] = await db.execute(
            "SELECT user_id FROM resources WHERE id = ?",
            [id]
        );

        if (resources.length === 0) {
            return res.status(404).json({
                message: "Resource does not exist"
            });
        }

        // Check resource ownership
        if (resources[0].user_id !== user_id) {
            return res.status(403).json({
                message: "Resource belongs to another user"
            });
        }

        // Delete the resource
        await db.execute(
            "DELETE FROM resources WHERE id = ? AND user_id = ?",
            [id, user_id]
        );

        return res.status(200).json({
            message: "Resource deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting resource:", error);

        return res.status(500).json({
            message: "Server error while deleting resource"
        });
    }
};
