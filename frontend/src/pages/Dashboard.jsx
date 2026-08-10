import { useState, useEffect,useMemo } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import useDebounce from '../hooks/useDebounce';

export default function Dashboard() {
    const [playlists, setPlaylists] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    
    // State for the manual URL import
    const [importUrl, setImportUrl] = useState('');
    const [isImporting, setIsImporting] = useState(false);
    const [importError, setImportError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    
    const navigate = useNavigate();

    const debouncedSearchTerm = useDebounce(searchTerm, 500);

    const filteredPlaylists = useMemo(() => {
        if (!debouncedSearchTerm) return playlists;
        return playlists.filter(playlist => 
            playlist.playlistName.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
        );
    }, [playlists, debouncedSearchTerm]);

    const fetchPlaylists = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/playlists`, {
                withCredentials: true 
            });
            setPlaylists(response.data.data);
        } catch (err) {
            if (err.response && err.response.status === 401) {
                navigate('/', { replace: true });
            } else {
                setError('Failed to load playlists. Please try again later.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPlaylists();
    }, [navigate]);

    const handleImport = async (e) => {
        e.preventDefault();
        if (!importUrl) return;
        
        setIsImporting(true);
        setImportError('');

        try {
            await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/playlists/import`, 
                { youtubeUrl: importUrl },
                { withCredentials: true }
            );
            
            setImportUrl(''); // Clear the input on success
            await fetchPlaylists(); // Refresh the grid to show the new playlist
        } catch (err) {
            setImportError(err.response?.data?.message || 'Failed to import playlist.');
        } finally {
            setIsImporting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-gray-500 font-bold text-xl animate-pulse">Loading your data...</p>
            </div>
        );
    }

    if (error) {
        return <div className="text-red-500 p-4 bg-red-50 rounded-md border border-red-200">{error}</div>;
    }

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-zinc-900 mb-2">Your Dashboard</h1>
                    <p className="text-gray-600 text-lg">Manage and track your YouTube learning progress.</p>
                </div>

                {/* The New Import Form */}
                <form onSubmit={handleImport} className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <input 
                        type="url" 
                        placeholder="Paste YouTube Playlist URL..." 
                        value={importUrl}
                        onChange={(e) => setImportUrl(e.target.value)}
                        required
                        className="p-2 border border-gray-300 rounded focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 min-w-75"
                    />
                    <button 
                        type="submit" 
                        disabled={isImporting}
                        className="px-4 py-2 bg-red-600 text-white font-bold rounded hover:bg-red-700 disabled:bg-gray-400 transition-colors shrink-0"
                    >
                        {isImporting ? 'Importing...' : 'Add Course'}
                    </button>
                </form>
            </div>

            {importError && (
                <div className="mb-6 p-3 bg-red-50 text-red-700 border border-red-200 rounded text-sm font-medium">
                    {importError}
                </div>
            )}
            
            {/* Search Input */}
            {playlists.length > 0 && (
                <div className="mb-6">
                    <input 
                        type="text" 
                        placeholder="🔍 Search your courses..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-1/3 p-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                    />
                </div>
            )}
            
            {playlists.length === 0 ? (
                <div className="p-12 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center bg-white shadow-sm">
                    <p className="text-gray-500 font-medium text-lg mb-2">No playlists tracked yet.</p>
                    <p className="text-gray-400 text-sm">Paste a URL above or use the Chrome Extension to get started.</p>
                </div>
            ) : filteredPlaylists.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                    No courses match your search.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Map over filteredPlaylists instead of playlists! */}
                    {filteredPlaylists.map((playlist) => (
                        <div key={playlist._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
                            <h3 className="font-bold text-xl text-zinc-900 mb-2 truncate" title={playlist.playlistName}>
                                {playlist.playlistName}
                            </h3>
                            <p className="text-gray-500 mb-4 flex-1">
                                {playlist.totalPlaylistVideos} Videos
                            </p>
                            <Link 
                                to={`/dashboard/playlist/${playlist._id}`}
                                className="block text-center w-full py-2 bg-red-50 text-red-700 font-bold rounded hover:bg-red-100 transition-colors cursor-pointer"
                            >
                                View Progress
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}