import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApiError } from "./utils/ApiError.js";

const app = express();

app.use(cors({
    origin: true,
    credentials: true
}));

// Setting request limit 
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));
app.use(cookieParser());
app.get("/", (req, res) => {
    res.send("<h1>Server is Live!</h1>.</p>");
});

import userRouter from "./routes/user.routes.js";
import playlistRouter from "./routes/playlist.routes.js";

app.use("/api/v1/users", userRouter);
app.use("/api/v1/playlists", playlistRouter);

app.use("/api/v1/playlists", playlistRouter); // Example of your routes

app.use((err, req, res, next) => {
    // If the error is an instance of our custom ApiError class
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: err.success,
            message: err.message,
            errors: err.errors
        });
    }

    // If it's some other unexpected server error (like a database crash)
    console.error(err); 
    return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

export { app };