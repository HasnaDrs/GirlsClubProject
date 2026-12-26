
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "node:fs";

import { fileURLToPath } from "node:url";

dotenv.config({
    path: fileURLToPath(new URL("../../.env", import.meta.url))
});
const serverPublicKey = fs.readFileSync(
    new URL("./mysql-public.pem", import.meta.url),
    "utf8"
);

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    serverPublicKey: serverPublicKey,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default db;
