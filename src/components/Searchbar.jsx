import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Searchbar() {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [ariaInvalid, setAriaInvalid] = useState(null);

    const handleSearch = (event) => {
        event.preventDefault();
        if (typeof search === 'string' && search.trim().length !== 0) {
            navigate(`/search?query=${search}`);
            setSearch("");
        } else {
            setAriaInvalid(true);
        }
    };

    return (
        <form onSubmit={handleSearch} className="flex gap-2 p-4 justify-center">
            <fieldset role="group" className="flex gap-2">
                <input
                    type="text"
                    name="search"
                    className="bg-gray-800 input input-bordered w-full md:w-auto px-4 py-2 rounded
                            transition-all duration-300 ease-in-out
                            focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
                            hover:shadow-lg hover:border-primary
                            placeholder:text-gray-400"
                    placeholder={ariaInvalid ? "Devi cercare qualcosa" : "Search a game"}
                    onChange={(event) => setSearch(event.target.value)}
                    value={search}
                    aria-invalid={ariaInvalid}
                />
                <button
                    type="submit"
                    className="btn btn-search btn-primary px-4 py-2"
                >
                    Search
                </button>
            </fieldset>
        </form>
    );
}