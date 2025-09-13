import React, { useState, useEffect } from 'react';
import { createClient } from "@supabase/supabase-js";
import { useNavigate } from 'react-router-dom';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function UpdateProfile() {
    const navigate = useNavigate();
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [profile, setProfile] = useState({
        username: '',
        website: '',
        avatar_url: ''
    });

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (session) {
            getProfile();
        }
    }, [session]);

    const getProfile = async () => {
        try {
            setLoading(true);
            if (!session?.user) {
                throw new Error('No user on the session!');
            }

            const { data, error, status } = await supabase
                .from('profiles')
                .select('username, website, avatar_url')
                .eq('id', session.user.id)
                .single();

            if (error) {
                if (status === 406) {
                    const defaultUsername = session.user.email.split('@');
                    const newProfile = {
                        id: session.user.id,
                        username: defaultUsername,
                        website: '',
                        avatar_url: '',
                        updated_at: new Date().toISOString(),
                    };
                    const { error: insertError } = await supabase
                        .from('profiles')
                        .insert(newProfile);

                    if (insertError) throw insertError;
                    setProfile(newProfile);
                    return;
                }
                throw error;
            }

            if (data) {
                setProfile(data);
            }
        } catch (error) {
            console.error('Error details:', error);
            alert(`Error loading user data: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async (e) => {
        e.preventDefault();
        try {
            if (!profile.username || profile.username.length < 3) {
                alert('Username must be at least 3 characters long');
                return;
            }

            setUpdating(true);

            if (!session?.user) {
                throw new Error('No user on the session!');
            }

            const updates = {
                id: session.user.id,
                username: profile.username,
                website: profile.website,
                avatar_url: profile.avatar_url,
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabase.from('profiles').upsert(updates);

            if (error) throw error;
            alert('Profile updated!');
            navigate('/');
        } catch (error) {
            console.error('Error updating profile:', error.message);
            alert('Error updating the data!');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent"></div>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="h-screen w-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center">
                <div className="text-white text-xl">Please log in to update your profile</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center mt-5">
            <div className="w-full max-w-md">
                <div className="bg-gray-900/80 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-700/50 p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="h-15 text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            Aggiorna Profilo
                        </h1>
                        <p className="text-gray-400 mt-2">
                            Modifica le tue informazioni personali
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={updateProfile} className="space-y-6">
                        {/* Email Field (Read-only) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={session.user.email}
                                disabled
                                className="w-full px-4 py-3 bg-gray-800/50 text-gray-400 rounded-xl border border-gray-600/50 cursor-not-allowed backdrop-blur-sm"
                            />
                        </div>

                        {/* Username Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Username
                            </label>
                            <input
                                type="text"
                                value={profile.username || ''}
                                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                                className="w-full px-4 py-3 bg-gray-800/50 text-white rounded-xl border border-gray-600/50 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all backdrop-blur-sm placeholder-gray-500"
                                placeholder="Il tuo username"
                            />
                        </div>

                        {/* Website Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Sito Web
                            </label>
                            <input
                                type="url"
                                value={profile.website || ''}
                                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                                className="w-full px-4 py-3 bg-gray-800/50 text-white rounded-xl border border-gray-600/50 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all backdrop-blur-sm placeholder-gray-500"
                                placeholder="https://tuosito.com"
                            />
                        </div>

                        {/* Avatar URL Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                URL Avatar
                            </label>
                            <input
                                type="url"
                                value={profile.avatar_url || ''}
                                onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })}
                                className="w-full px-4 py-3 bg-gray-800/50 text-white rounded-xl border border-gray-600/50 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all backdrop-blur-sm placeholder-gray-500"
                                placeholder="https://esempio.com/avatar.jpg"
                            />
                        </div>

                        {/* Update Button */}
                        <button
                            type="submit"
                            disabled={updating}
                            className={`w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-200 ${updating
                                    ? 'bg-gray-600 cursor-not-allowed opacity-50'
                                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 hover:shadow-lg hover:shadow-purple-500/25 transform hover:-translate-y-0.5'
                                }`}
                        >
                            {updating ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Aggiornamento...
                                </span>
                            ) : (
                                'Aggiorna Profilo'
                            )}
                        </button>

                        {/* Divider */}
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-600/50"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="bg-gray-900/80 px-4 text-gray-400">oppure</span>
                            </div>
                        </div>

                        {/* Sign Out Button */}
                        <button
                            type="button"
                            onClick={() => supabase.auth.signOut()}
                            className="w-full py-3 px-4 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 border border-red-600/30 rounded-xl font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-red-500/10 transform hover:-translate-y-0.5"
                        >
                            Disconnetti
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
