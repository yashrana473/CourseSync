import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.models.js";

const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const accessToken = req.cookies?.accessToken;

        if (accessToken) {
            try {
                const decodedToken = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
                req.user = await User.findById(decodedToken._id).select("-password -refreshToken");
                return next(); // Token is good, proceed
            } catch (error) {
                // Access token expired! Don't crash, just move to step 2
            }
        }

        // 2.If Access token failed, checking the Refresh Token
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            throw new ApiError(401, "Session expired. Please log in again.");
        }

        const decodedRefresh = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedRefresh._id);

        if (!user || user.refreshToken !== refreshToken) {
            throw new ApiError(401, "Invalid session");
        }

        const newAccessToken = user.generateAccessToken();

        res.cookie("accessToken", newAccessToken, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        req.user = user;
        next();

    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid authentication");
    }
});

export { verifyJWT };