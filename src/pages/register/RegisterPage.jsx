import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { data } from "react-router";
import { useNavigate } from "react-router-dom";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function ModernRegisterFormDark() {
    const [formState, setFormState] = useState({
        email: "",
        firstName: "",
        lastName: "",
        username: "",
        password: "",
    });
    const [formErrors, setFormErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const navigate = useNavigate()

    const handleInputChange = (field, value) => {
        setFormState((prev) => ({ ...prev, [field]: value }));
        if (formErrors[field]) {
            setFormErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        const errors = {};
        if (!formState.email.includes("@")) errors.email = "Email non valida";
        if (formState.firstName.length < 2) errors.firstName = "Nome troppo corto";
        if (formState.lastName.length < 2) errors.lastName = "Cognome troppo corto";
        if (formState.username.length < 3) errors.username = "Username troppo corto";
        if (formState.password.length < 8) errors.password = "Password troppo corta";

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            setMessage("Correggi gli errori nel form");
            return;
        }

        setMessage("Registrazione avviata...");
        setIsLoading(true);

        const { data, error } = await supabase.auth.signUp({
            email: formState.email,
            password: formState.password,
            options: {
                data: {
                    first_name: formState.firstName,
                    last_name: formState.lastName,
                    username: formState.username,
                }
            }
        });

        if (data.user && !data.user.email_confirmed_at) {
        setMessage("Registrazione completata! Controlla la tua email per confermare l'account prima di accedere.");

    } else {

        setMessage("Registrazione completata!");
        await new Promise((resolve) => setTimeout(resolve, 1500));
        navigate('/');
    }
    };

    return (
        <div className="h-screen w-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center p-6">
            <div className="bg-gray-900 rounded-2xl shadow-2xl p-10 max-w-md w-full text-gray-300">
                <h2 className="text-4xl font-bold text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2 h-15">
                    Register
                </h2>

                {message && (
                    <p
                        className={`mb-6 text-center text-lg ${message.includes("completata") ? "text-green-400" : "text-red-400"
                            }`}
                    >
                        {message}
                    </p>
                )}

                <form onSubmit={onSubmit} noValidate>
                    <div className="space-y-6">
                        {[
                            { id: "email", label: "Email", type: "email", placeholder: "esempio@mail.com" },
                            { id: "firstName", label: "Nome", type: "text", placeholder: "Nome" },
                            { id: "lastName", label: "Cognome", type: "text", placeholder: "Cognome" },
                            { id: "username", label: "Username", type: "text", placeholder: "Username" },
                            { id: "password", label: "Password", type: "password", placeholder: "Inserisci la password" },
                        ].map(({ id, label, type, placeholder }) => (
                            <div key={id}>
                                <label htmlFor={id} className="block mb-2 text-sm font-semibold text-gray-300">
                                    {label}
                                </label>
                                <input
                                    id={id}
                                    type={type}
                                    placeholder={placeholder}
                                    value={formState[id]}
                                    onChange={(e) => handleInputChange(id, e.target.value)}
                                    disabled={isLoading}
                                    className={`w-full rounded-lg border px-4 py-3 placeholder-gray-500 bg-gray-800 text-gray-200 transition focus:outline-none focus:ring-4 ${formErrors[id] ? "border-purple-500 focus:ring-purple-400" : "border-blue-600 focus:ring-blue-400"
                                        }`}
                                    aria-invalid={!!formErrors[id]}
                                    aria-describedby={`${id}-error`}
                                />
                                {formErrors[id] && (
                                    <p id={`${id}-error`} className="mt-1 text-sm text-purple-400">
                                        {formErrors[id]}
                                    </p>
                                )}
                            </div>
                        ))}
                        <div>Se hai già un account <a className="text-blue-600" href="/login">accedi</a>!</div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg py-3 text-white font-bold text-lg transition"
                        >
                            {isLoading ? "Registrazione..." : "Registrati"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
