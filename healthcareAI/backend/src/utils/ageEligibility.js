/**
 * checkAgeEligibility(drug_name, patient_age)
 *
 * Checks whether a patient of a given age is eligible to take a drug.
 * Priority order:
 *   1. Well-known clinical age rules (KNOWN_AGE_RULES)
 *   2. Parsed min age from OpenFDA label text
 *   3. Safe default with advisory
 *
 * Returns: { eligible: boolean | null, message: string }
 */

import { getDrugInformation } from "../services/drugInfoService.js";

// ─── Well-known clinical age rules ───────────────────────────────────────────
// Keyed by lowercase generic / brand name.
// min: minimum age in years (0 = all ages including newborns)
// max: upper threshold in years (null = no upper limit)
const KNOWN_AGE_RULES = new Map([
    ["ibuprofen", { min: 6, max: null, tooYoung: "Not recommended for children under 6 years" }],
    ["advil", { min: 6, max: null, tooYoung: "Not recommended for children under 6 years" }],
    ["motrin", { min: 6, max: null, tooYoung: "Not recommended for children under 6 years" }],
    ["aspirin", { min: 18, max: null, tooYoung: "Not recommended for anyone under 18 — risk of Reye's syndrome in children" }],
    ["bayer", { min: 18, max: null, tooYoung: "Not recommended for anyone under 18 — risk of Reye's syndrome in children" }],
    ["acetaminophen", { min: 0, max: null }],
    ["tylenol", { min: 0, max: null }],
    ["paracetamol", { min: 0, max: null }],
    ["amoxicillin", { min: 0, max: null }],
    ["azithromycin", { min: 0, max: null }],
    ["metformin", { min: 10, max: null, tooYoung: "Metformin is not approved for children under 10 years" }],
    ["warfarin", { min: 18, max: null, tooYoung: "Warfarin is typically restricted to adults 18 years and older" }],
    ["atorvastatin", { min: 10, max: null, tooYoung: "Not recommended for children under 10 years" }],
    ["lipitor", { min: 10, max: null, tooYoung: "Not recommended for children under 10 years" }],
    ["simvastatin", { min: 10, max: null, tooYoung: "Not recommended for children under 10 years" }],
    ["zocor", { min: 10, max: null, tooYoung: "Not recommended for children under 10 years" }],
    ["codeine", { min: 18, max: null, tooYoung: "Codeine is contraindicated under 18 — risk of respiratory depression" }],
    ["tramadol", { min: 18, max: null, tooYoung: "Not approved for patients under 18 years" }],
    ["naproxen", { min: 12, max: null, tooYoung: "Not recommended for children under 12 years" }],
    ["aleve", { min: 12, max: null, tooYoung: "Not recommended for children under 12 years" }],
    ["diclofenac", { min: 18, max: null, tooYoung: "Not recommended for patients under 18 years" }],
    ["cetirizine", { min: 2, max: null, tooYoung: "Not recommended for children under 2 years" }],
    ["zyrtec", { min: 2, max: null, tooYoung: "Not recommended for children under 2 years" }],
    ["loratadine", { min: 2, max: null, tooYoung: "Not recommended for children under 2 years" }],
    ["claritin", { min: 2, max: null, tooYoung: "Not recommended for children under 2 years" }],
    ["diphenhydramine", { min: 6, max: null, tooYoung: "Not recommended for children under 6 years" }],
    ["benadryl", { min: 6, max: null, tooYoung: "Not recommended for children under 6 years" }],
    ["omeprazole", { min: 1, max: null, tooYoung: "Not recommended for infants under 1 year" }],
    ["nexium", { min: 1, max: null, tooYoung: "Not recommended for infants under 1 year" }],
    ["pantoprazole", { min: 5, max: null, tooYoung: "Not recommended for children under 5 years" }],
    ["melatonin", { min: 0, max: null }],
    ["amoxicillin clavulanate", { min: 0, max: null }]
]);

// ─── Age text parser (fallback for OpenFDA label) ────────────────────────────
function parseMinAgeFromText(ageLimit) {
    if (!ageLimit || typeof ageLimit !== "string") {
        return null;
    }

    const text = ageLimit.toLowerCase();

    // "12 years and older", "6 years of age and older"
    const olderMatch = text.match(/(\d+)\s*years?\s*(?:of age\s*)?and older/);
    if (olderMatch) {
        return Number(olderMatch[1]);
    }

    // "adults 18+", "adults 18 years"
    const adultExplicit = text.match(/adults?\s+(\d+)\s*(?:\+|years?)/);
    if (adultExplicit) {
        return Number(adultExplicit[1]);
    }

    // "not recommended under X years" / "under X years of age"
    const underMatch = text.match(/under\s+(\d+)\s*years?/);
    if (underMatch) {
        return Number(underMatch[1]);
    }

    // broad signals
    if (text.includes("adults only") || text.includes("adult use only")) {
        return 18;
    }

    return null;
}

// ─── Public function ──────────────────────────────────────────────────────────
/**
 * @param {string} drug_name - Generic or brand name of the drug
 * @param {number|string} patient_age - Patient's age in years
 * @returns {Promise<{ eligible: boolean|null, message: string }>}
 *
 * @example
 * await checkAgeEligibility("Ibuprofen", 5)
 * // → { eligible: false, message: "Not recommended for children under 6 years" }
 *
 * @example
 * await checkAgeEligibility("Ibuprofen", 25)
 * // → { eligible: true, message: "Ibuprofen can be taken at age 25." }
 */
export async function checkAgeEligibility(drug_name, patient_age) {
    // — Input validation -------------------------------------------------------
    if (!drug_name || typeof drug_name !== "string" || !drug_name.trim()) {
        return { eligible: false, message: "A valid drug name is required." };
    }

    const age = Number(patient_age);
    if (!Number.isFinite(age) || age < 0 || age > 130) {
        return { eligible: false, message: "Patient age must be a number between 0 and 130." };
    }

    const key = drug_name.trim().toLowerCase();

    // — 1. Well-known clinical rules -------------------------------------------
    const rule = KNOWN_AGE_RULES.get(key);
    if (rule) {
        if (rule.min > 0 && age < rule.min) {
            return {
                eligible: false,
                message: rule.tooYoung ?? `Not recommended for patients under ${rule.min} years.`
            };
        }

        if (rule.max !== null && age > rule.max) {
            return {
                eligible: false,
                message: rule.tooOld ?? `Not recommended for patients over ${rule.max} years.`
            };
        }

        return {
            eligible: true,
            message: `${drug_name} can be taken at age ${age}.`
        };
    }

    // — 2. OpenFDA label text fallback -----------------------------------------
    let drugInfo;
    try {
        drugInfo = await getDrugInformation(drug_name);
    } catch {
        return {
            eligible: null,
            message: "Could not retrieve drug information to evaluate eligibility."
        };
    }

    if (!drugInfo) {
        return {
            eligible: null,
            message: `No information found for "${drug_name}". Cannot determine age eligibility.`
        };
    }

    const minAge = parseMinAgeFromText(drugInfo.age_limit);

    if (minAge !== null && age < minAge) {
        return {
            eligible: false,
            message: `Not recommended for patients under ${minAge} years based on the current drug label.`
        };
    }

    // — 3. No restriction found ------------------------------------------------
    return {
        eligible: true,
        message: `No age restriction found for "${drugInfo.drug_name}" at age ${age}. Always consult a healthcare professional.`
    };
}
