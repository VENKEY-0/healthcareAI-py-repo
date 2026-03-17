import axios from "axios";
import { getAutocompleteFromCache, getCachedDrug, upsertDrugCache } from "../db.js";
import { parseDrugLabel } from "../utils/drugParser.js";

const OPENFDA_BASE_URL = process.env.OPENFDA_BASE_URL || "https://api.fda.gov/drug/label.json";
const CACHE_TTL_HOURS = Number(process.env.CACHE_TTL_HOURS || 24);

function isCacheFresh(cachedAt) {
    const cachedDate = new Date(cachedAt).getTime();
    const now = Date.now();
    const ttl = CACHE_TTL_HOURS * 60 * 60 * 1000;
    return now - cachedDate <= ttl;
}

async function fetchLabel(name) {
    const escaped = name.replace(/"/g, "\\\"").trim();

    const queries = [
        `openfda.brand_name:\"${escaped}\"+openfda.generic_name:\"${escaped}\"`,
        `openfda.brand_name:${escaped}*+openfda.generic_name:${escaped}*`
    ];

    for (const query of queries) {
        try {
            const response = await axios.get(OPENFDA_BASE_URL, {
                params: {
                    search: query,
                    limit: 1
                },
                timeout: 10000
            });

            const result = response.data?.results?.[0];
            if (result) {
                return result;
            }
        } catch (error) {
            if (error.response?.status === 404) {
                continue;
            }
            throw error;
        }
    }

    return null;
}

export async function getDrugInfo(name) {
    const normalized = name.toLowerCase().trim();

    const cached = getCachedDrug(normalized);
    if (cached && isCacheFresh(cached.cached_at)) {
        return JSON.parse(cached.payload);
    }

    const label = await fetchLabel(name);
    if (!label) {
        return null;
    }

    const parsed = parseDrugLabel(label);
    parsed.lastUpdated = new Date().toISOString();

    upsertDrugCache(normalized, parsed);
    return parsed;
}

export async function getDrugAutocomplete(query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized || normalized.length < 2) {
        return [];
    }

    const cachedSuggestions = getAutocompleteFromCache(normalized);

    try {
        const response = await axios.get(OPENFDA_BASE_URL, {
            params: {
                search: `openfda.brand_name:${normalized}*+openfda.generic_name:${normalized}*`,
                limit: 10
            },
            timeout: 8000
        });

        const apiSuggestions = (response.data?.results || [])
            .flatMap((item) => [
                ...(item.openfda?.brand_name || []),
                ...(item.openfda?.generic_name || [])
            ])
            .map((item) => item.trim())
            .filter(Boolean);

        const unique = [...new Set([...cachedSuggestions, ...apiSuggestions])]
            .slice(0, 8)
            .sort((a, b) => a.localeCompare(b));

        return unique;
    } catch (error) {
        if (error.response?.status === 404) {
            return cachedSuggestions;
        }

        if (cachedSuggestions.length > 0) {
            return cachedSuggestions;
        }

        throw error;
    }
}
