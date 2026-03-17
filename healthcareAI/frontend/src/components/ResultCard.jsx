function Badge({ label, value }) {
    return (
        <div className={`badge badge-${value}`}>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

function ListSection({ title, items }) {
    return (
        <section>
            <h3>{title}</h3>
            <ul>
                {items.map((item, index) => (
                    <li key={`${title}-${index}`}>{item}</li>
                ))}
            </ul>
        </section>
    );
}

export default function ResultCard({ data, age, ageResult, onAgeChange, onAgeCheck, ageLoading }) {
    if (!data) {
        return null;
    }

    return (
        <article className="result-card">
            <header>
                <p className="tag">{data.source}</p>
                <h2>{data.name}</h2>
                <p className="subtle">Generic: {data.genericName}</p>
            </header>

            <section>
                <h3>Who can take this medicine</h3>
                <p>{data.whoCanTake}</p>
            </section>

            <section>
                <h3>Age limits</h3>
                <p>
                    Minimum: {data.ageLimits.min ?? "Not specified"} | Maximum: {data.ageLimits.max ?? "Not specified"}
                </p>
                <p className="subtle">{data.ageLimits.notes}</p>
            </section>

            <section>
                <h3>Standard dosage</h3>
                <p>{data.dosage}</p>
            </section>

            <section className="badge-grid">
                <Badge label="Children" value={data.safety.children} />
                <Badge label="Adults" value={data.safety.adults} />
                <Badge label="Elderly" value={data.safety.elderly} />
            </section>

            <ListSection title="Warnings" items={data.warnings} />
            <ListSection title="Contraindications" items={data.contraindications} />
            <ListSection title="Basic side effects" items={data.sideEffects} />

            <section className="age-checker">
                <h3>Age eligibility checker</h3>
                <div className="age-row">
                    <input
                        type="number"
                        min="0"
                        value={age}
                        placeholder="Enter age"
                        onChange={(event) => onAgeChange(event.target.value)}
                    />
                    <button type="button" onClick={onAgeCheck} disabled={ageLoading}>
                        {ageLoading ? "Checking..." : "Check age"}
                    </button>
                </div>
                {ageResult ? (
                    <p className={ageResult.eligible ? "age-ok" : "age-no"}>{ageResult.reason}</p>
                ) : null}
            </section>
        </article>
    );
}
