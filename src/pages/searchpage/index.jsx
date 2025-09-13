import { useEffect } from "react";
import { useSearchParams } from "react-router";
import CardGame from "../../components/CardGame";
import useFetchSolution from "../../hook/useFetchSolution";

export default function SearchPage() {
    let [searchParams] = useSearchParams();
    const game = searchParams.get("query");

    const initialUrl = `https://api.rawg.io/api/games?key=9269195f491e44539d7a2d10ce87ab15&search=${game}`;

    const { loading, data, error, updateUrl } = useFetchSolution(initialUrl);

    useEffect(() => {
        updateUrl(initialUrl);
    }, [initialUrl, updateUrl]);

    return (
        <div className="max-w-[95%] mx-auto mt-4">
            <h1 className="text-center text-xl sm:text-2xl md:text-3xl font-bold mb-4">
                Risultati per: {game}
            </h1>
            {loading && <p className="text-center text-lg">⏳ Caricamento giochi...</p>}
            {error && <h1 className="text-center text-red-500">❌ Errore: {error}</h1>}
            <div className="flex flex-wrap justify-center grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                {data && data.results.map((game) => (
                    <div className="p-1" key={game.id}>
                        <CardGame game={game} />
                    </div>
                ))}
            </div>
        </div>
    );
}