import LazyLoadGameImage from "./LazyLoadGameImage";
import { Link } from "react-router";
import ToggleFavorite from "../pages/gamepage/ToggleFavorite";
import useFetchSolution from "../hook/useFetchSolution";

export default function CardGame({ game }) {
    const updateUrl = `https://api.rawg.io/api/games/${game.id}?key=2ba08b9a793a4b5086e4dc94d880fd92`;
    const data = useFetchSolution(updateUrl);

    if (!game) return null;

    const genres = Array.isArray(game.genres)
        ? game.genres.map((genre) => genre.name).join(", ")
        : "N/A";

    const { background_image: image } = game;

    return (
        <article className="card-game m-4 mt-10 bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow flex flex-col hover:scale-105 relative">
            <div className="absolute top-2 right-2 z-10 bg-black bg-opacity-50 rounded-full p-2">
                <ToggleFavorite data={game} />
            </div>

            <div className="w-full h-40 overflow-hidden">
                <LazyLoadGameImage image={image} />
            </div>

            <div className="p-4 mt-4 flex flex-col justify-between flex-grow">
                <div>
                    <strong className="text-white block mb-2 text-center">
                        {game.name || "Titolo non disponibile"}
                    </strong>
                    <small className="text-gray-400 block mb-2 text-center">
                        {genres}
                    </small>
                    <p className="text-gray-500 text-sm mb-4 text-center">
                        Data di uscita: {game.released || "Non disponibile"}
                    </p>
                </div>

                <button className="w-full bg-gradient-to-br text-xl from-blue-500 to-purple-600 hover:from-purple-800 hover:to-blue-700 text-white py-2 px-4 rounded transition-colors">
                    <Link to={`/games/${game.slug}/${game.id}`}>Visita il gioco</Link>
                </button>
            </div>
        </article>
    );
}