import { useState, useEffect, useContext, useCallback } from "react";
import supabase from "../supabase/supabase-client";
import SessionContext from "./SessionContext";
import FavoritesContext from "./FavoritesContext";

export default function FavoritesProvider({ children }) {
    const { session } = useContext(SessionContext);
    const [favorites, setFavorites] = useState([]);

    const getFavorites = useCallback(async () => {
        if (!session?.user?.id) return;

        let { data: favourites, error } = await supabase
            .from("favorites")
            .select("*")
            .eq("user_id", session.user.id);

        if (error) {
            console.log(error);
            console.log("Errore in console");
        } else {
            setFavorites(favourites || []);
        }
    }, [session?.user?.id]);

    const addFavorites = async (game) => {
        if (!session?.user?.id) return;

        try {
            const { data, error } = await supabase
                .from("favorites")
                .insert([
                    {
                        user_id: session.user.id,
                        game_id: game.id,
                        game_name: game.name,
                        game_image: game.background_image,
                    },
                ])
                .select()
                .single();

            if (error) {
                console.error("Errore addFavorites:", error);
                return;
            }

            // ✅ Aggiorna immediatamente lo stato locale
            console.log("✅ Aggiunto ai favoriti:", data);
            setFavorites(prev => [...prev, data]);

        } catch (error) {
            console.error("Errore catch addFavorites:", error);
        }
    };

    const removeFavorite = async (gameOrId) => {
        if (!session?.user?.id) return;

        // ✅ Gestisce sia oggetto che ID
        const gameId = typeof gameOrId === 'object' ? gameOrId.id : gameOrId;

        try {
            const { error } = await supabase
                .from("favorites")
                .delete()
                .eq("game_id", gameId)
                .eq("user_id", session.user.id);

            if (error) {
                console.error("Errore removeFavorite:", error);
                return;
            }

            // ✅ Aggiorna immediatamente lo stato locale
            console.log("✅ Rimosso dai favoriti:", gameId);
            setFavorites(prev => prev.filter(fav => fav.game_id !== gameId));

        } catch (error) {
            console.error("Errore catch removeFavorite:", error);
        }
    };

    // ✅ Helper per controllare se un gioco è nei favoriti
    const isFavorite = useCallback((gameId) => {
        return favorites.some(fav => fav.game_id === gameId);
    }, [favorites]);

    useEffect(() => {
        if (session?.user?.id) {
            getFavorites();
        } else {
            setFavorites([]);
        }
    }, [getFavorites, session?.user?.id]);

    // Real-time subscription
    useEffect(() => {
        if (!session?.user?.id) return;

        const channel = supabase
            .channel("favorites-realtime")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "favorites",
                    filter: `user_id=eq.${session.user.id}` // ✅ Filtra per utente
                },
                (payload) => {
                    console.log("🔄 Real-time update:", payload);
                    // Ricarica solo se necessario (come backup)
                    getFavorites();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [session?.user?.id, getFavorites]);

    return (
        <FavoritesContext.Provider
            value={{
                favorites,
                setFavorites,
                addFavorites,
                removeFavorite,
                isFavorite,
                getFavorites,
            }}
        >
            {children}
        </FavoritesContext.Provider>
    );
}