import { useState, useEffect, useRef, useContext } from 'react';
import supabase from '../supabase/supabase-client';
import SessionContext from '../context/SessionContext';

function RealtimeChat({ gameId }) {
    const { session } = useContext(SessionContext);

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState(null);

    const messagesEndRef = useRef(null);

    // Funzione per scrollare al fondo dei messaggi
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Caricamento messaggi persistenti per gameId (convertito a int)
    const loadMessages = async () => {
        if (!gameId) {
            setMessages([]);
            setLoading(false);
            setError('gameId non valido');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const intGameId = parseInt(gameId);

            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('game_id', intGameId)
                .order('created_at', { ascending: true });

            if (error) {
                setError(`Errore caricamento messaggi: ${error.message}`);
                setMessages([]);
            } else {
                setMessages(data || []);
            }
        } catch (err) {
            setError(`Errore di connessione: ${err.message}`);
            setMessages([]);
        } finally {
            setLoading(false);
        }
    };

    // Setup della sottoscrizione realtime per nuovi messaggi
    useEffect(() => {
        if (!gameId) return;

        const intGameId = parseInt(gameId);

        loadMessages();

        const channel = supabase
            .channel(`messages-${intGameId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `game_id=eq.${intGameId}`,
                },
                (payload) => {
                    setMessages((current) => [...current, payload.new]);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [gameId]);

    // Scroll ogni volta che i messaggi cambiano
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Invio messaggio
    const sendMessage = async (e) => {
        e.preventDefault();

        if (!session) {
            alert('Devi effettuare l\'accesso per chattare!');
            return;
        }

        if (!newMessage.trim()) return;

        setSending(true);
        setError(null);

        try {
            const intGameId = parseInt(gameId);

            const messageData = {
                content: newMessage.trim(),
                profile_id: session.user.id,
                profile_username:
                    session.user.user_metadata?.username || session.user.email.split('@')[0],
                game_id: intGameId,
            };

            const { error } = await supabase.from('messages').insert([messageData]).select();

            if (error) {
                setError(`Errore invio messaggio: ${error.message}`);
            } else {
                setNewMessage('');
                // Non serve aggiornare manualmente: subscribe aggiorna in realtime
            }
        } catch (err) {
            setError(`Errore durante l'invio: ${err.message}`);
        } finally {
            setSending(false);
        }
    };

    if (!gameId) {
        return (
            <div className="gaming-card-dark rounded-2xl p-6 text-center text-gray-400">
                <p className="text-lg font-semibold mb-2">Chat non disponibile</p>
                <p>gameId non valido o mancante</p>
            </div>
        );
    }

    return (
        <div className="gaming-card-dark rounded-2xl overflow-hidden">
            <div className="bg-gradient-gaming p-4">
                <h3 className="text-lg font-bold text-white flex items-center">
                    Chat Gaming (ID: {gameId})
                    <span className="ml-2 w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                </h3>
                <p className="text-white/80 text-sm">Chatta con altri gamer in tempo reale</p>
                {error && (
                    <div className="mt-2 p-2 bg-red-500/20 border border-red-500/30 rounded text-red-300 text-sm">
                        {error}
                        <button onClick={loadMessages} className="ml-2 underline hover:no-underline">
                            Riprova
                        </button>
                    </div>
                )}
            </div>

            <div className="h-96 overflow-y-auto p-4 space-y-3 bg-gray-900/50">
                {loading ? (
                    <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                        Caricamento chat...
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-400 text-center">
                        Nessun messaggio ancora. Sii il primo a scrivere!
                    </div>
                ) : (
                    messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${session?.user.id === message.profile_id ? 'justify-end' : 'justify-start'
                                }`}
                        >
                            <div
                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${session?.user.id === message.profile_id
                                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
                                        : 'bg-gray-700 text-gray-200'
                                    }`}

                            >
                                <div className="text-xs opacity-75 mb-1">{message.profile_username || 'Gamer'}</div>
                                <div className="break-words">{message.content}</div>
                                <div className="text-xs opacity-50 mt-1">
                                    {new Date(message.created_at).toLocaleTimeString('it-IT', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </div>
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-700/50">
                {session ? (
                    <form onSubmit={sendMessage} className="flex space-x-3">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Scrivi un messaggio..."
                            className="flex-1 gaming-input"
                            disabled={sending}
                        />
                        <button
                            type="submit"
                            disabled={sending || !newMessage.trim()}
                            className={`btn-gaming ${sending || !newMessage.trim() ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                        >
                            {sending ? (
                                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            )}
                        </button>
                    </form>
                ) : (
                    <div className="text-center py-4 text-gray-400">
                        Accedi per partecipare alla chat
                        <br />
                        <a href="/login" className="btn-gaming text-sm inline-block mt-2">
                            🎮 Accedi
                        </a>
                    </div>
                )}
            </div>

            <div className="px-4 py-2 bg-gray-800/50 border-t border-gray-700/50">
                <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>💬 {messages.length} messaggi</span>
                    <span className="flex items-center">
                        <span className="w-2 h-2 bg-green-400 rounded-full mr-1"></span>
                        Chat attiva
                    </span>
                </div>
            </div>
        </div>
    );
}

export default RealtimeChat;
