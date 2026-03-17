import DrugSearch from "./components/DrugSearch";
import MedicalDisclaimer from "./components/MedicalDisclaimer";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function App() {
    return (
        <div className="min-h-screen bg-slate-50">
            <header className="border-b border-slate-200 bg-white px-4 py-4 shadow-sm">
                <div className="mx-auto max-w-3xl">
                    <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-sky-700">
                        MediCheck
                    </span>
                    <h1 className="mt-2 text-3xl font-bold text-slate-900">
                        Medicine Safety Guide
                    </h1>
                    <p className="mt-1 text-slate-600">
                        Search any drug and get age-safe dosage, warnings, and eligibility information instantly.
                    </p>
                </div>
            </header>

            <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
                <MedicalDisclaimer />
                <DrugSearch />
            </main>

            <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
                MediCheck &copy; {new Date().getFullYear()} &mdash; Powered by OpenFDA
            </footer>
        </div>
    );
}
