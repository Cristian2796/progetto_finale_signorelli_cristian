import { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Searchbar from "./Searchbar";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGavel } from '@fortawesome/free-solid-svg-icons';
import SessionContext from "../context/SessionContext";
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const useSession = () => useContext(SessionContext);

export default function Header() {
    const { session, signOut } = useSession();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const [avatar, setAvatar] = useState(null);
    const [profile, setProfile] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    const handleSignOut = async () => {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            
            setIsAccountOpen(false);
            setIsMenuOpen(false);
            
            window.location.href = '/';
            window.location.reload(true);
        } catch (error) {
            console.error('Errore durante il logout:', error);
            alert('Errore durante il logout: ' + error.message);
        }
    };

    useEffect(() => {
        if (!session) {
            setIsAccountOpen(false);
            setIsMenuOpen(false);
        }
    }, [session]);

    useEffect(() => {
        setIsMenuOpen(false);
        setIsAccountOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!session?.user) return;

            try {

                let { data, error } = await supabase
                    .from('profiles')
                    .select('username, avatar_url')
                    .eq('id', session.user.id)
                    .single();

                if (error && error.code === 'PGRST116') {
                    const newProfile = {
                        id: session.user.id,
                        username: session.user.email.split('@')[0],
                        avatar_url: null,
                        updated_at: new Date().toISOString(),
                    };

                    const { data: insertedProfile, error: insertError } = await supabase
                        .from('profiles')
                        .insert(newProfile)
                        .select()
                        .single();

                    if (insertError) {
                        console.error('Error creating profile:', insertError);
                        return;
                    }

                    data = insertedProfile;
                } else if (error) {
                    console.error('Error fetching profile:', error);
                    return;
                }

                if (data) {
                    setProfile(data);
                    setAvatar(data.avatar_url);
                }
            } catch (error) {
                console.error('Error in profile fetch/create:', error);
            }
        };

        fetchProfile();
    }, [session]);

    const isAuthPage = () => {
        const authPages = ['/register', '/login', '/account'];
        return authPages.some(page => location.pathname.startsWith(page));
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-950/95 backdrop-blur-md border-b border-gray-800 shadow-2xl w-full">
            <div className="max-w-9xl px-4 sm:px-4 lg:px-4">
                <div className="flex justify-between items-center h-16">

                    <div className="flex items-start">
                        <div className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                            <Link to="/" className="hover:underline"> Game<FontAwesomeIcon icon={faGavel} className="text-indigo-400" />hor</Link>
                        </div>
                    </div>
                    <div>
                        <Searchbar />
                    </div>

                    <div className="hidden md:flex items-center space-x-8 justify-end">
                        {session ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                                    className="flex items-center space-x-3 text-gray-300 hover:text-white"
                                >
                                    <div className="w-8 h-8 rounded-full p-[2px] bg-gradient-to-r from-blue-500 to-purple-600">
                                        <div className="w-full h-full rounded-full overflow-hidden bg-gray-900">
                                            {avatar ? (
                                                <img 
                                                    src={avatar} 
                                                    alt="Profile" 
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                                    <span className="text-sm text-white">
                                                        {profile?.username?.[0].toUpperCase() || '?'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <span>{profile?.username || 'User'}</span>
                                    <svg
                                        className={`w-4 h-4 transition-transform duration-200 ${isAccountOpen ? 'rotate-180' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {isAccountOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-md rounded-lg shadow-xl border border-gray-700 py-2">
                                        <ul className="py-1">
                                            <li>
                                                <Link to="/account" className="secondary block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 transition-colors duration-150">
                                                    Profilo
                                                </Link>
                                            </li>
                                            <li>
                                                <Link to="/favorites" className="secondary block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 transition-colors duration-150">
                                                    Favoriti
                                                </Link>
                                            </li>
                                            <li>
                                                <hr className="border-gray-600 my-1" />
                                            </li>
                                            <li>
                                                <button
                                                    onClick={handleSignOut}
                                                    className="secondary block w-full text-left px-4 py-2 text-red-300 hover:text-red-200 hover:bg-gray-700/50 transition-colors duration-150"
                                                >
                                                    Logout
                                                </button>
                                            </li>
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="relative">
                                <button
                                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                                    className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors duration-200 font-medium"
                                >
                                    <span>Account</span>
                                    <svg
                                        className={`w-4 h-4 transition-transform duration-200 ${isAccountOpen ? 'rotate-180' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {isAccountOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-md rounded-lg shadow-xl border border-gray-700 py-2">
                                        <ul className="py-1">
                                            <li>
                                                <Link
                                                    to="/login"
                                                    onClick={() => setIsAccountOpen(false)}
                                                    className="secondary block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 transition-colors duration-150"
                                                >
                                                    Login
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    to="/register"
                                                    onClick={() => setIsAccountOpen(false)}
                                                    className="secondary block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 transition-colors duration-150"
                                                >
                                                    Register
                                                </Link>
                                            </li>
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="md:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="p-2 text-gray-400 hover:text-white transition-colors duration-200"
                        >
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                {isMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {isMenuOpen && (
                <div className="md:hidden bg-gray-900/98 backdrop-blur-md border-t border-gray-800">
                    <div className="px-2 pt-2 pb-3 space-y-1">
                        {session ? (
                            <div className="px-3 py-2">
                                <div className="text-gray-400 text-sm font-medium mb-2">
                                    {session.user.user_metadata?.username || 'Gamer'}
                                </div>
                                <div className="space-y-1 pl-4">
                                    <Link to="/account" className="block py-1 text-gray-300 hover:text-white transition-colors duration-150">
                                        Profilo
                                    </Link>
                                    <button
                                        onClick={handleSignOut}
                                        className="block py-1 text-red-500 hover:text-red-400 transition-colors duration-150"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="px-3 py-2">
                                <div className="text-gray-400 text-sm font-medium mb-2">Account</div>
                                <div className="space-y-1 pl-4">
                                    <Link
                                        to="/login"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="block py-1 text-gray-300 hover:text-white transition-colors duration-150"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/register"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="block py-1 text-gray-300 hover:text-white transition-colors duration-150"
                                    >
                                        Register
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}