export default function SearchBar({
    query,
    onQueryChange,
    onSearch,
    suggestions,
    onSuggestionSelect,
    loadingSuggestions
}) {
    return (
        <form className="search-panel" onSubmit={onSearch}>
            <label className="field-label" htmlFor="medicine-name">
                Search medicine name
            </label>
            <div className="search-row">
                <input
                    id="medicine-name"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                    placeholder="e.g. ibuprofen, amoxicillin"
                    autoComplete="off"
                />
                <button type="submit">Check</button>
            </div>

            {loadingSuggestions ? <p className="hint">Loading suggestions...</p> : null}

            {suggestions.length > 0 ? (
                <ul className="suggestion-list">
                    {suggestions.map((item) => (
                        <li key={item}>
                            <button type="button" onClick={() => onSuggestionSelect(item)}>
                                {item}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
        </form>
    );
}
