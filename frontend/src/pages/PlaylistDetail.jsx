import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useVirtualizer } from '@tanstack/react-virtual';

export default function PlaylistDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [playlist, setPlaylist] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
   
    const [activeVideo, setActiveVideo] = useState(null);

    // Ref for the scrolling container
    const parentRef = useRef(null);

    useEffect(() => {
        const fetchPlaylistDetails = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/playlists/${id}`, {
                    withCredentials: true
                });
                
                const data = response.data.data;
                setPlaylist(data);
                
                // Automatically queue up the first unwatched video or very first video if all are watched
                if (data.trackedVideos && data.trackedVideos.length > 0) {
                    const firstUnwatched = data.trackedVideos.find(v => !v.isWatched);
                    setActiveVideo(firstUnwatched || data.trackedVideos[0]);
                }
                
            } catch (err) {
                if (err.response && err.response.status === 401) {
                    navigate('/', { replace: true });
                } else {
                    setError('Failed to load playlist. Please try again later.');
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchPlaylistDetails();
    }, [id, navigate]);

    // Initialize the Virtualizer
    const rowVirtualizer = useVirtualizer({
        count: playlist?.trackedVideos?.length || 0,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 130, // Approximate height of a row in pixels
        overscan: 5, // Renders 5 extra items off-screen for smoother scrolling
    });

    if (isLoading) return <div className="text-center mt-20 text-gray-500 font-bold animate-pulse">Loading course environment...</div>;
    if (error) return <div className="text-center mt-20 text-red-500 font-bold">{error}</div>;
    if (!playlist) return null;

    const formatDuration = (totalSeconds) => {
        if (!totalSeconds) return "0:00";
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const watchedCount = playlist.trackedVideos ? playlist.trackedVideos.filter(video => video.isWatched).length : 0;

    const handleToggleWatch = async (e, videoId, currentWatchedStatus) => {
        // Prevent clicking the button from also triggering the row click (which changes the video)
        e.stopPropagation();

        setPlaylist((prevPlaylist) => {
            const updatedVideos = prevPlaylist.trackedVideos.map((video) => {
                if (video._id === videoId) {
                    return { ...video, isWatched: !currentWatchedStatus };
                }
                return video;
            });
            return { ...prevPlaylist, trackedVideos: updatedVideos };
        });

        try {
            await axios.put(
                `${import.meta.env.VITE_API_BASE_URL}/playlists/${id}/videos/${videoId}/watch`,
                {},
                { withCredentials: true }
            );
        } catch (err) {
            console.error("Backend update failed, reverting UI state:", err);
            setPlaylist((prevPlaylist) => {
                const revertedVideos = prevPlaylist.trackedVideos.map((video) => {
                    if (video._id === videoId) {
                        return { ...video, isWatched: currentWatchedStatus };
                    }
                    return video;
                });
                return { ...prevPlaylist, trackedVideos: revertedVideos };
            });
        }
    };

    const handleDeletePlaylist = async () => {
        const confirmDelete = window.confirm("Are you sure you want to delete this course? This cannot be undone.");
        if (!confirmDelete) return;

        try {
            await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/playlists/${id}`, {
                withCredentials: true
            });
            navigate('/dashboard');
        } catch (error) {
            console.error("Failed to delete playlist:", error);
            alert("Failed to delete the playlist. Please try again.");
        }
    };

    const totalSeconds = playlist.trackedVideos ? playlist.trackedVideos.reduce((acc, video) => acc + video.durationInSeconds, 0) : 0;
    const totalHours = Math.floor(totalSeconds / 3600);
    const totalMinutes = Math.floor((totalSeconds % 3600) / 60);
    const formattedTotalDuration = totalHours > 0 ? `${totalHours}h ${totalMinutes}m` : `${totalMinutes}m`;

    const handleToggleImportant = async (playlistId, videoId, currentStatus) => {
        try {
            // Instantly update the UI 
            setPlaylist(prev => {
                const updatedVideos = prev.trackedVideos.map(video => 
                    video._id === videoId ? { ...video, isImportant: !currentStatus } : video
                );
                return { ...prev, trackedVideos: updatedVideos };
            });

            await axios.patch(
                `${import.meta.env.VITE_API_BASE_URL}/playlists/${playlistId}/videos/${videoId}/important`,
                {},
                { withCredentials: true }
            );
        } catch (error) {
            console.error("Failed to toggle importance");
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-12">
            <Link to="/dashboard" className="text-red-600 hover:text-red-800 font-bold mb-6 inline-block transition-colors">
                &larr; Back to Dashboard
            </Link>

            <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-zinc-900 mb-2">{playlist.playlistName}</h1>
                    <div className="flex items-center gap-3 text-gray-600 font-medium flex-wrap">
                        <p>{playlist.totalPlaylistVideos} Videos Tracked</p>
                        <span>•</span>
                        <p>Total Time: {formattedTotalDuration}</p> 
                        <span>•</span>
                        <p className="text-green-600">{watchedCount} Watched</p>
                    </div>
                </div>

                <button 
                    onClick={handleDeletePlaylist}
                    className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-md font-bold text-sm hover:bg-red-100 transition-colors shrink-0"
                >
                    Delete Course
                </button>
            </div>

            {/* Embedded Video Player */}
            {activeVideo && (
                <div className="w-full bg-black rounded-xl overflow-hidden shadow-lg mb-8 aspect-video relative">
                    <iframe 
                        className="absolute top-0 left-0 w-full h-full"
                        src={`https://www.youtube.com/embed/${activeVideo.youtubeVideoId}?rel=0`} 
                        title="YouTube video player" 
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen>
                    </iframe>
                </div>
            )}

            {/* Video Curriculum List */}
            <h2 className="text-xl font-bold text-zinc-900 mb-4">Course Curriculum</h2>
            
            {/* The Virtualized UI Structure */}
            {playlist.trackedVideos && playlist.trackedVideos.length > 0 ? (
                <div 
                    ref={parentRef} 
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-y-auto custom-scrollbar"
                    style={{ height: '600px' }} 
                >
                    <div
                        style={{
                            height: `${rowVirtualizer.getTotalSize()}px`,
                            width: '100%',
                            position: 'relative',
                        }}
                    >
                        <ul className="divide-y divide-gray-100 m-0 p-0">
                            {rowVirtualizer.getVirtualItems().map((virtualItem) => {
                                const video = playlist.trackedVideos[virtualItem.index];
                                const isActive = activeVideo && activeVideo._id === video._id;
                                
                                return (
                                    <li 
                                        key={virtualItem.key} 
                                        data-index={virtualItem.index}
                                        ref={rowVirtualizer.measureElement}
                                        onClick={() => setActiveVideo(video)}
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            transform: `translateY(${virtualItem.start}px)`,
                                        }}
                                        className={`p-4 transition-colors flex items-center gap-4 sm:gap-6 cursor-pointer border-b border-gray-100 ${
                                            isActive ? 'bg-red-50 border-l-4 border-l-red-600' : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                                        }`}
                                    >
                                        <span className={`font-bold w-6 text-right hidden sm:block ${isActive ? 'text-red-600' : 'text-gray-400'}`}>
                                            {virtualItem.index + 1}
                                        </span>

                                        <div className="w-32 sm:w-40 shrink-0 relative rounded-md overflow-hidden bg-gray-200 aspect-video">
                                            {video.youtubeVideoId ? (
                                                <img
                                                    src={`https://img.youtube.com/vi/${video.youtubeVideoId}/hqdefault.jpg`}
                                                    alt={video.videoTitle}
                                                    className={`object-cover w-full h-full transition-opacity ${isActive ? 'opacity-100' : 'opacity-80'}`}
                                                />
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-gray-400 text-xs">No Image</div>
                                            )}
                                            {/* Play icon overlay for the active video */}
                                            {isActive && (
                                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                                    <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                                                        <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-10 border-l-white border-b-[6px] border-b-transparent ml-1"></div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <h3 className={`text-base font-bold truncate mb-1 ${isActive ? 'text-red-700' : 'text-zinc-900'}`} title={video.videoTitle}>
                                                {video.videoTitle}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                Duration: {formatDuration(video.durationInSeconds)}
                                            </p>
                                        </div>

                                        {/*Action Buttons Container*/}
                                        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                                            
                                            {/* The Star Button */}
                                            <button 
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleToggleImportant(playlist._id, video._id, video.isImportant)
                                                }}
                                                className="p-1 sm:p-2 transition-transform hover:scale-110 focus:outline-none"
                                                title={video.isImportant ? "Remove bookmark" : "Mark as important"}
                                            >
                                                {video.isImportant ? (
                                                    <span className="text-yellow-500 text-2xl drop-shadow-sm">★</span>
                                                ) : (
                                                    <span className="text-gray-300 text-2xl hover:text-yellow-400">☆</span>
                                                )}
                                            </button>

                                            {/* The Watched Button */}
                                            <button
                                                onClick={(e) => handleToggleWatch(e, video._id, video.isWatched)}
                                                className={`px-3 py-2 sm:px-4 rounded font-bold text-sm transition-colors ${
                                                    video.isWatched
                                                        ? 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-200'
                                                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-200'
                                                }`}
                                            >
                                                {video.isWatched ? '✓ Watched' : 'Mark Watched'}
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500 font-medium">
                    No videos found in this playlist.
                </div>
            )}
        </div>
    );
}