import jwt from "jsonwebtoken";

// Verify the user's token
export const authenticateToken = (req, res, next) => {

    // 1. Get the Authorization header
    const authHeader = req.headers.authorization;

    // 2. Extract the token
    const [scheme, token] = authHeader?.split(" ") ?? [];

    // 3. Check whether the token exists
    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    // 4. Verify the token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 5. Make the user's ID available to other files
        req.user = { id: decoded.id };

        // 6. Continue to the requested route
        next();

    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
};