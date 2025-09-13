import { useParams } from 'react-router-dom';
import useFetchSolution from "../../hook/useFetchSolution";
import ToggleFavorite from "./ToggleFavorite";
import Chatbox from '../../components/Chatbox';

export default function GamePage() {
    const { id } = useParams();
    const API_KEY = "2ba08b9a793a4b5086e4dc94d880fd92";
    const initialUrl = `https://api.rawg.io/api/games/${id}?key=${API_KEY}`;

    const { data, loading, error } = useFetchSolution(initialUrl);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-white text-xl">⏳ Caricamento giochi...</div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-red-500 text-xl">❌ Errore: {error}</div>
        </div>
    );

    if (!data) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-yellow-500 text-xl">⚠️ Nessun dato disponibile</div>
        </div>
    );

    return (
        <div className="min-h-screen py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl p-8 border border-gray-700/50">
                    <div className="flex flex-col gap-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="rounded-xl overflow-hidden shadow-xl">
                                {data.background_image && (
                                    <img
                                        src={data.background_image}
                                        alt={data.name || "Game image"}
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                    />
                                )}
                            </div>

                            <div className="text-white space-y-6">
                                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                    {data.name}
                                </h1>
                                <div className="space-y-4">
                                    <p className="flex items-center gap-2">
                                        <span className="text-gray-400">Released:</span>
                                        <span>{new Date(data.released).toLocaleDateString()}</span>
                                    </p>
                                    <div className="flex flex-col gap-2">
                                        <p className="flex items-center gap-2">
                                            <span className="text-gray-400">Rating:</span>
                                            <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full">
                                                {data.rating}/5
                                            </span>
                                        </p>
                                        <ToggleFavorite data={data} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="text-white">
                            <h2 className="text-2xl font-semibold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                About
                            </h2>
                            <p className="text-gray-300 leading-relaxed">{data.description_raw}</p>
                        </div>
                        <div className="style-chatbox">
                            <Chatbox data={data && data} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
