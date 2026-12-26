
import db from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
// Register a new user
export const register = async (req, res) => {
    try {
        // 1. Get information sent by the frontend
        const {
            club_access_key,
            email,
            password,
            first_name,
            last_name,
            age,
            phone,
            major,
            interest
        } = req.body;

        // 2. Check required fields
        if (
            !club_access_key ||
            !email ||
            !password ||
            !first_name ||
            !last_name ||
            !age ||
            !phone ||
            !major ||
            !interest
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // 3. Verify the club access key
        if (club_access_key !== process.env.CLUB_ACCESS_KEY) {
            return res.status(401).json({
                message: "Invalid club access key"
            });
        }

        // 4. Check whether the email already exists
        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // 5. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 6. Save the new user in the database
        await db.query(
            `INSERT INTO users
            (email, password, first_name, last_name, age, phone, major, interest)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                email,
                hashedPassword,
                first_name,
                last_name,
                age,
                phone,
                major,
                interest
            ]
        );

        // 7. Send success response
        return res.status(201).json({
            message: "Account created successfully"
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
// Login an existing user
export const login = async (req, res) => {
    try {
        // 1. Get email and password
        const { email, password } = req.body;

        // 2. Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // 3. Find the user in the database
        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = users[0];
        // After finding the user
        console.log("CHECK 1: User found");

        // 4. Compare the entered password with the stored hash
        console.log("CHECK 2: Starting password comparison");

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        console.log("CHECK 3: Password comparison finished");

        // 5. Create a JWT
        console.log("CHECK 4: Starting JWT creation");

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );
        console.log("CHECK 5: JWT created");
        // 6. Send the token to the frontend
        return res.status(200).json({
            message: "Login successful",
            token: token
        });

    }  catch (error) {
    console.error("LOGIN ERROR:");
    console.error(error.stack || error);

    return res.status(500).json({
        message: "Internal server error"
    });
}
};