
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import drugRoute from "./routes/drug.js";
import { connectMongo, isMongoAvailable } from "./mongo.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "MediCheck API" });
});

app.use(drugRoute);

async function startServer() {
    await connectMongo();
    app.listen(PORT, () => {
        const cacheMode = isMongoAvailable() ? "MongoDB cache enabled" : "MongoDB cache disabled";
        console.log(`MediCheck server running on http://localhost:${PORT} (${cacheMode})`);
    });
}

startServer();
