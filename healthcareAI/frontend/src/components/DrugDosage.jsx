function inferDosageByAge(dosageText) {
    const text = dosageText || "Dosage data not available.";

    return [
        {
            ageGroup: "Children",
            dosage: "Consult pediatric label guidance",
            frequency: "As directed by pediatrician"
        },
        {
            ageGroup: "Adults",
            dosage: text,
            frequency: "Every 4-6 hours or as directed"
        },
        {
            ageGroup: "Elderly",
            dosage: "Start with lowest effective dose",
            frequency: "Monitor closely and follow doctor advice"
        }
    ];
}

export default function DrugDosage({ drug }) {
    const rows = inferDosageByAge(drug?.dosage);

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="mb-3 text-lg font-semibold text-slate-900">Dosage Guidance</h3>

            <div className="overflow-x-auto">
                <table className="min-w-full border-collapse text-left text-sm">
                    <thead>
                        <tr className="bg-slate-100 text-slate-700">
                            <th className="px-3 py-2 font-semibold">Age Group</th>
                            <th className="px-3 py-2 font-semibold">Dosage</th>
                            <th className="px-3 py-2 font-semibold">Frequency</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.ageGroup} className="border-b border-slate-200">
                                <td className="px-3 py-2 font-medium text-slate-900">{row.ageGroup}</td>
                                <td className="px-3 py-2 text-slate-700">{row.dosage}</td>
                                <td className="px-3 py-2 text-slate-700">{row.frequency}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
