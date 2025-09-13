// src/pages/ProfilePage.jsx
import { useContext } from 'react';
import SessionContext from '../../context/SessionContext';
import FavoritesContext from '../../context/FavoritesContext';
import { FaTrashAlt } from 'react-icons/fa';

export default function ProfilePage() {
    const { session } = useContext(SessionContext);
    const { favorites, removeFavorite } = useContext(FavoritesContext);

    const username = session?.user?.user_metadata?.username || 'Gamer';

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 text-white">

            <h3 className="text-3xl font-semibold mb-20 text-center mt-20">🎮 I tuoi giochi preferiti</h3>

            {favorites.length === 0 ? (
                <p className="text-center text-gray-400">Non hai ancora aggiunto nessun gioco ai preferiti.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 justify-items-center">
                    {favorites.map((game) => (
                        <div
                            key={game.id}
                            className="relative w-72 h-72 rounded-full p-[5px] bg-gradient-to-r from-blue-500 to-purple-600 shadow-2xl group hover:shadow-3xl transition-all duration-300"
                        >
                            <div className="rounded-full w-full h-full bg-gray-900 flex flex-col items-center justify-center text-center overflow-hidden px-6">
                                <div className="w-40 h-40 rounded-full overflow-hidden mb-4">
                                    <img
                                        src={game.game_image}
                                        alt={game.game_name}
                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <p className="text-lg font-semibold whitespace-normal break-words">
                                    {game.game_name}
                                </p>
                            </div>

                            <button
                                onClick={() => removeFavorite(game.game_id)}
                                className="absolute top-4 right-4 bg-gray-800 bg-opacity-90 hover:bg-red-600 text-white p-3 rounded-full shadow-lg transition"
                                aria-label="Rimuovi dai favoriti"
                            >
                                <FaTrashAlt size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
