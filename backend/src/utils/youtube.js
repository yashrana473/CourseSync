import { ApiError } from "./ApiError.js";
import { parse, toSeconds } from "iso8601-duration";

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const BASE_URL = "https://www.googleapis.com/youtube/v3";

const fetchYoutubePlaylistData = async (playlistId) => {
    try {
        // Fetch playlist details
        const metaResponse = await fetch(
            `${BASE_URL}/playlists?part=snippet&id=${playlistId}&key=${YOUTUBE_API_KEY}`
        );
        const metaData = await metaResponse.json();

        if (!metaData.items || metaData.items.length === 0) {
            throw new ApiError(404, "YouTube playlist not found or is private.");
        }

        const playlistName = metaData.items[0].snippet.title;

        // Fetch all videos (50 per request)
        let allVideos = [];
        let nextPageToken = "";

        // NEW: Track duration requests, maximum 3 at a time
        const durationRequests = [];
        let durationError = null;

        do {
            const url = `${BASE_URL}/playlistItems?part=snippet&maxResults=50&playlistId=${playlistId}&key=${YOUTUBE_API_KEY}&pageToken=${nextPageToken}`;

            const videoResponse = await fetch(url);
            const videoData = await videoResponse.json();

            if (videoData.items && videoData.items.length > 0) {

                const videoIds = videoData.items
                    .map((item) => item.snippet.resourceId.videoId)
                    .join(",");

                // Format videos as before, initially with duration 0
                const formattedVideos = videoData.items.map((item) => {
                    const videoId = item.snippet.resourceId.videoId;

                    return {
                        youtubeVideoId: videoId,
                        videoTitle: item.snippet.title,
                        durationInSeconds: 0,
                        isWatched: false,
                        isImportant: false,
                        savedWatchSpeed: 1.0
                    };
                });

                allVideos.push(...formattedVideos);

                // NEW: Fetch durations without blocking the next page
                const durationTask = (async () => {
                    const detailsResponse = await fetch(
                        `${BASE_URL}/videos?part=contentDetails&id=${videoIds}&key=${YOUTUBE_API_KEY}`
                    );

                    if (!detailsResponse.ok) {
                        throw new ApiError(
                            502,
                            "Failed to fetch video durations"
                        );
                    }

                    const detailsData = await detailsResponse.json();

                    const durationMap = {};

                    if (detailsData.items) {
                        detailsData.items.forEach((video) => {
                            durationMap[video.id] = toSeconds(
                                parse(video.contentDetails.duration)
                            );
                        });
                    }

                    // Update the existing video objects
                    formattedVideos.forEach((video) => {
                        video.durationInSeconds =
                            durationMap[video.youtubeVideoId] ?? 0;
                    });

                })().catch((error) => {
                    durationError ??= error;
                });

                durationRequests.push(durationTask);

                // NEW: Limit concurrent requests to 3
                if (durationRequests.length === 3) {
                    await Promise.all(durationRequests);

                    durationRequests.length = 0;

                    if (durationError) {
                        throw durationError;
                    }
                }
            }

            nextPageToken = videoData.nextPageToken || "";

        } while (nextPageToken);

        // NEW: Wait for remaining duration requests
        await Promise.all(durationRequests);

        if (durationError) {
            throw durationError;
        }

        return {
            playlistName,
            totalVideos: allVideos.length,
            videos: allVideos
        };

    } catch (error) {
        throw new ApiError(
            500,
            error?.message || "Failed to fetch data from YouTube API"
        );
    }
};

export { fetchYoutubePlaylistData };
