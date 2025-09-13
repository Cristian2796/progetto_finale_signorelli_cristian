import useFetchSolution from "../../hook/useFetchSolution";
import CardGame from "../../components/CardGame";

const API_KEY = "2ba08b9a793a4b5086e4dc94d880fd92";
const initialUrl = `https://api.rawg.io/api/games?key=${API_KEY}&dates=2024-01-01,2024-12-31&page=1`;

export default function HomePage() {
    const { data, loading, error, updateUrl } = useFetchSolution(initialUrl);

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
        <div className="container mx-auto px-4 py-8 max-w-[95%] mt-20">
            <div className="rounded-lg">
                <div className="flex flex-wrap justify-center grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                    {data.results.map((game) => (
                        <div key={game.id} className="transform transition duration-300 hover:scale-105">
                            <CardGame game={game} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}