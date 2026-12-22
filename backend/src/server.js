
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import db from "./config/db.js";
import authRoutes from "./routes/authroutes.js";
import userRoutes from "./routes/userroutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import cors from "cors";
const app = express();
const PORT = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Middleware
app.use(cors({
    origin: "http://localhost:63342"
}));
app.use(express.json());
const imagesPath = path.join(__dirname, "..", "girls_club_pictures");

console.log("Images folder:", imagesPath);

app.use("/images", express.static(imagesPath));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/resources", resourceRoutes);




app.use(
    "/images",
    express.static(path.join(__dirname, "..", "girls_club_pictures"))
);// Test route
app.get("/", (req, res) => {
    res.send("Girls Club Backend is running!");
});
// Test MySQL connection
app.get("/test-db", async (req, res) => {
    try {
        const [tables] = await db.query("SHOW TABLES");

        console.log(tables);
        res.json(tables);

    } catch (error) {
        console.error("Database error:", error.message);
        res.status(500).send("Database connection failed!");
    }
});
// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
