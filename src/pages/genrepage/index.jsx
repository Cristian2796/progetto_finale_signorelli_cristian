import { useParams } from 'react-router-dom';
import useFetchSolution from "../../hook/useFetchSolution";
import CardGame from "../../components/CardGame";
import { useEffect } from 'react';

export default function GenrePage() {

    const { genre } = useParams();

    const API_KEY = "2ba08b9a793a4b5086e4dc94d880fd92";

    const getApiUrl = (genreName) => {
        return `https://api.rawg.io/api/games?key=${API_KEY}&genres=${genreName}&page=1`
    }

    const { data, loading, error, updateUrl } = useFetchSolution(getApiUrl(genre));

    useEffect(() => {
        if (genre) {
            updateUrl(getApiUrl(genre))
        }
    }, [genre])

    if (loading) {
        return <div className="text-center text-xl">⏳ Caricamento giochi...</div>;
    }

    if (error) {
        return <div className="text-center text-xl">❌ Errore: {error}</div>;
    }

    if (!data) {
        return <div className="text-center text-xl">⚠️ Nessun dato disponibile</div>;
    }

    return (
        <>
            <div className="container mx-auto px-4 py-8">
                <h2 className="text-2xl font-bold mb-6 text-white text-center mt-20">
                    Welcome to {genre} games
                </h2>
                <div className="grid-games-list">
                    <div className="flex flex-wrap justify-center grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                        {data.results.map((game) => (

                            <CardGame key={game.id} game={game} />
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}