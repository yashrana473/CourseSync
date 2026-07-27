import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Header() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            // Call to the backend to clear the HTTPonly cookies
            await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/users/logout`,
                {},
                { withCredentials: true }
            );
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            // Always redirect to login, even if the backend call fails
            navigate('/');
        }
    };

    return (
        <nav className="flex justify-between items-center px-8 py-4 bg-zinc-900 text-white shadow-md">
            <h2 className="m-0 text-red-600 font-bold text-2xl tracking-tight">
                CourseSync
            </h2>
            <button 
                onClick={handleLogout}
                className="px-4 py-2 bg-transparent text-white border border-white rounded font-bold transition-colors hover:bg-white hover:text-zinc-900 cursor-pointer"
            >
                Logout
            </button>
        </nav>
    );
}