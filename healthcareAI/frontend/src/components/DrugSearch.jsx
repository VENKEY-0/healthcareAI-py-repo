import { useEffect, useMemo, useState } from "react";
import DrugDosage from "./DrugDosage";
import MedicalDisclaimer from "./MedicalDisclaimer";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

export default function DrugSearch() {
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [drug, setDrug] = useState(null);

    const canSearch = useMemo(() => query.trim().length > 1, [query]);

    useEffect(() => {
        const value = query.trim();
        if (value.length < 2) {
            setSuggestions([]);
            return;
        }

        const timer = setTimeout(async () => {
            try {
                setIsSuggesting(true);
                const response = await fetch(`${API_BASE_URL}/drug/autocomplete?q=${encodeURIComponent(value)}`);
                if (!response.ok) {
                    throw new Error("Unable to fetch suggestions.");
                }

                const data = await response.json();
                setSuggestions(Array.isArray(data) ? data : []);
            } catch {
                setSuggestions([]);
            } finally {
                setIsSuggesting(false);
            }
        }, 350);

        return () => clearTimeout(timer);
    }, [query]);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!canSearch) {
            return;
        }

        setLoading(true);
        setError("");
        setDrug(null);

        try {
            const response = await fetch(`${API_BASE_URL}/drug/${encodeURIComponent(query.trim())}`);
            const payload = await response.json();

            if (!response.ok) {
                throw new Error(payload.message || "Drug not found.");
            }

            setDrug(payload);
            setSuggestions([]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function selectSuggestion(name) {
        setQuery(name);
        setSuggestions([]);
    }

    return (
        <div className="space-y-5">
            <form
                onSubmit={handleSubmit}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
                <label htmlFor="drug-search" className="mb-2 block text-sm font-medium text-slate-700">
                    Search Medicine
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                        id="drug-search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Type medicine name"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-med-600"
                    />
                    <button
                        type="submit"
                        className="rounded-lg bg-med-700 px-4 py-2 font-semibold text-white hover:bg-med-900"
                    >
                        Search
                    </button>
                </div>

                {isSuggesting ? <p className="mt-2 text-xs text-slate-500">Loading suggestions...</p> : null}

                {suggestions.length > 0 ? (
                    <ul className="mt-2 max-h-52 overflow-auto rounded-lg border border-slate-200 bg-white">
                        {suggestions.map((item) => (
                            <li key={item}>
                                <button
                                    type="button"
                                    onClick={() => selectSuggestion(item)}
                                    className="w-full border-b border-slate-100 px-3 py-2 text-left text-sm hover:bg-slate-50"
                                >
                                    {item}
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : null}
            </form>

            <MedicalDisclaimer />

            {loading ? (
                <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">Fetching drug information...</p>
            ) : null}

            {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

            {drug ? (
                <article className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <header className="border-b border-slate-200 pb-3">
                        <h2 className="text-2xl font-bold text-slate-900">{drug.drug_name}</h2>
                        <p className="mt-1 text-sm text-slate-600">Age limit: {drug.age_limit}</p>
                    </header>

                    <section>
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">Who can take it</h3>
                        <p className="mt-1 text-slate-700">{drug.who_can_take}</p>
                    </section>

                    <DrugDosage drug={drug} />

                    <section>
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">Side effects</h3>
                        <p className="mt-1 text-slate-700">{drug.side_effects}</p>
                    </section>

                    <section className="rounded-lg border border-red-300 bg-red-50 p-4">
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-red-700">Warnings</h3>
                        <p className="mt-1 text-red-700">{drug.warnings}</p>
                    </section>

                    <MedicalDisclaimer />
                </article>
            ) : null}
        </div>
    );
}
