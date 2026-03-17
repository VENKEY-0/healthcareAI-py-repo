import axios from "axios";
import { getMongoDb } from "../mongo.js";
import { buildAgeLimit, firstSentence } from "../utils/formatters.js";

const OPENFDA_BASE_URL = process.env.OPENFDA_BASE_URL || "https://api.fda.gov/drug/label.json";
const CACHE_TTL_HOURS = Number(process.env.CACHE_TTL_HOURS || 24);

function normalizeName(name) {
    return name.trim().toLowerCase();
}

function isFresh(cachedAt) {
    const ttlMs = CACHE_TTL_HOURS * 60 * 60 * 1000;
    return Date.now() - new Date(cachedAt).getTime() <= ttlMs;
}

function mapDrugResponse(record, requestedName) {
    const openfda = record.openfda || {};

    return {
        drug_name: openfda.brand_name?.[0] || openfda.generic_name?.[0] || requestedName,
        age_limit: buildAgeLimit(record),
        dosage: firstSentence(record.dosage_and_administration, "Dosage data not available."),
        who_can_take: firstSentence(record.indications_and_usage, "Who can take this drug is not specified."),
        warnings: firstSentence(record.warnings, "Warnings not listed."),
        side_effects: firstSentence(record.adverse_reactions, "Side effects not listed.")
    };
}

async function fetchFromOpenFda(drugName) {
    const normalizedName = drugName.replace(/[^a-zA-Z0-9\s-]/g, " ").trim();
    if (!normalizedName) {
        const invalidInput = new Error("Drug name contains no searchable characters.");
        invalidInput.status = 400;
        throw invalidInput;
    }

    const escapedName = normalizedName.replace(/"/g, "\\\"");

    const queryCandidates = [
        `openfda.brand_name:\"${escapedName}\"`,
        `openfda.generic_name:\"${escapedName}\"`,
        `openfda.brand_name:${escapedName}*`,
        `openfda.generic_name:${escapedName}*`
    ];

    for (const search of queryCandidates) {
        try {
            const response = await axios.get(OPENFDA_BASE_URL, {
                params: { search, limit: 1 },
                timeout: 10000
            });

            const result = response.data?.results?.[0];
            if (result) {
                return result;
            }
        } catch (error) {
            const status = error.response?.status;
            if (status >= 400 && status < 500) {
                continue;
            }

            const apiError = new Error("OpenFDA request failed.");
            apiError.status = 502;
            apiError.details = error.message;
            throw apiError;
        }
    }

    return null;
}

export async function getDrugInformation(drugName) {
    const normalized = normalizeName(drugName);
    const db = getMongoDb();
    const cache = db?.collection("drug_cache");

    if (cache) {
        const cached = await cache.findOne({ name: normalized });
        if (cached && isFresh(cached.cachedAt)) {
            return cached.data;
        }
    }

    const record = await fetchFromOpenFda(drugName);
    if (!record) {
        return null;
    }

    const data = mapDrugResponse(record, drugName);

    if (cache) {
        await cache.updateOne(
            { name: normalized },
            {
                $set: {
                    name: normalized,
                    data,
                    cachedAt: new Date()
                }
            },
            { upsert: true }
        );
    }

    return data;
}
