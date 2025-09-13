import { Link, useLocation } from 'react-router-dom'; // Update this import
import useFetchSolution from '../hook/useFetchSolution';

export default function GenresDropdown() {
    const location = useLocation();
    const API_KEY = "2ba08b9a793a4b5086e4dc94d880fd92";
    const initialUrl = `https://api.rawg.io/api/genres?key=${API_KEY}`;

    const { data: genres, loading, error } = useFetchSolution(initialUrl);

    // Add this check to hide the dropdown on account pages
    const isAuthPage = () => {
        const authPages = ['/register', '/login', '/account', '/favorites', '/games/:slug/:id'];
        return authPages.some(page => location.pathname.startsWith(page));
    };

    // Return null instead of rendering if on auth pages
    if (isAuthPage()) return null;

    if (loading) return <div>⏳ Caricamento giochi...</div>;
    if (error) return <div>❌ Errore: {error}</div>;
    if (!genres) return <div>⚠️ Nessun dato disponibile</div>;

    return (
        <div className="relative">
            <details className="dropdown mt-20 absolute left-0 z-1 ms-1">
                <summary className='genres-button btn list-none'>Genres</summary>
                <ul className='p-1 rounded-lg shadow-xl flex flex-col gap-2'>
                    {genres.results && genres.results.map((genre) => (
                        <li
                            key={genre.id}
                            className='px-2 py-1 mt-2 hover:bg-gray-600 rounded-md cursor-pointer text-white'
                        >
                            <Link to={`/games/${genre.slug}`}>{genre.name}</Link>
                        </li>
                    ))}
                </ul>
            </details>
        </div>

    );
}