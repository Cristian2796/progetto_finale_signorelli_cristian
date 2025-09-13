import { useContext } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import FavoritesContext from "../../context/FavoritesContext";

export default function ToggleFavorite({ data }) {
    // ✅ PRIMA importa dal context
    const { favorites, addFavorites, removeFavorite } = useContext(FavoritesContext);

    // ✅ POI definisci la funzione che usa favorites
    const isFavorite = () => favorites.find((el) => el.game_id === data?.id);

    // ✅ Controllo di sicurezza
    if (!data?.id) return null;

    return (
        <div>
            {isFavorite() ? (
                <button
                    onClick={() => removeFavorite(data.id)} // ✅ Passa solo l'ID
                    className="text-red-500 hover:text-red-600 transition-colors text-xl"
                    title="Rimuovi dai preferiti"
                >
                    <FaHeart />
                </button>
            ) : (
                <button
                    onClick={() => addFavorites(data)} // ✅ Passa l'oggetto completo
                    className="text-gray-400 hover:text-red-500 transition-colors text-xl"
                    title="Aggiungi ai preferiti"
                >
                    <FaRegHeart />
                </button>
            )}
        </div>
    );
}