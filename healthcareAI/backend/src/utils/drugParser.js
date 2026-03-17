function firstLine(textBlocks = []) {
    if (!Array.isArray(textBlocks) || textBlocks.length === 0) {
        return "Not available in the current label.";
    }

    const cleaned = textBlocks.join(" ").replace(/\s+/g, " ").trim();
    const sentence = cleaned.split(/[.!?]/).find(Boolean);
    return sentence ? `${sentence.trim()}.` : cleaned;
}

function listFromField(field = [], fallback = "Not listed.") {
    if (!Array.isArray(field) || field.length === 0) {
        return [fallback];
    }

    const combined = field.join(" ").replace(/\s+/g, " ").trim();
    const parts = combined
        .split(/;|\.|\n|\*/)
        .map((item) => item.trim())
        .filter((item) => item.length > 3)
        .slice(0, 6);

    return parts.length ? parts : [combined];
}

function inferAgeLimits(record) {
    const text = [
        ...(record.pediatric_use || []),
        ...(record.geriatric_use || []),
        ...(record.dosage_and_administration || [])
    ]
        .join(" ")
        .toLowerCase();

    let min = null;
    let max = null;

    const olderMatch = text.match(/(\d{1,2})\s*years?\s*(of age)?\s*and older/);
    if (olderMatch) {
        min = Number(olderMatch[1]);
    }

    const underMatch = text.match(/under\s*(\d{1,2})\s*years?/);
    if (underMatch) {
        max = Number(underMatch[1]) - 1;
    }

    if (text.includes("adults")) {
        min = min ?? 18;
    }

    return {
        min,
        max,
        notes: text
            ? firstLine([text])
            : "Age guidance is not explicitly available in the label."
    };
}

function resolveSafety(text, positiveTerms, negativeTerms) {
    const lowered = (text || "").toLowerCase();

    if (negativeTerms.some((term) => lowered.includes(term))) {
        return "no";
    }

    if (positiveTerms.some((term) => lowered.includes(term))) {
        return "yes";
    }

    return "caution";
}

export function parseDrugLabel(record) {
    const openfda = record.openfda || {};
    const brandName = openfda.brand_name?.[0] || "Unknown brand";
    const genericName = openfda.generic_name?.[0] || "Unknown generic";

    const pediatricText = (record.pediatric_use || []).join(" ");
    const geriatricText = (record.geriatric_use || []).join(" ");

    const ageLimits = inferAgeLimits(record);

    return {
        name: brandName,
        genericName,
        whoCanTake: firstLine(record.indications_and_usage),
        ageLimits,
        dosage: firstLine(record.dosage_and_administration),
        warnings: listFromField(record.warnings),
        contraindications: listFromField(record.contraindications),
        safety: {
            children: resolveSafety(
                pediatricText,
                ["established", "children", "pediatric patients"],
                ["not been established", "not recommended", "contraindicated"]
            ),
            adults: "yes",
            elderly: resolveSafety(
                geriatricText,
                ["no overall differences", "safe", "effective"],
                ["greater sensitivity", "not recommended", "contraindicated"]
            )
        },
        sideEffects: listFromField(record.adverse_reactions),
        source: "OpenFDA"
    };
}

export function checkAgeEligibility(drugInfo, age) {
    const numericAge = Number(age);
    if (Number.isNaN(numericAge) || numericAge < 0) {
        return { eligible: false, reason: "Please enter a valid age." };
    }

    const { min, max } = drugInfo.ageLimits || {};
    if (typeof min === "number" && numericAge < min) {
        return {
            eligible: false,
            reason: `This medicine is generally labeled for ages ${min}+.`
        };
    }

    if (typeof max === "number" && numericAge > max) {
        return {
            eligible: false,
            reason: `This medicine is generally labeled up to age ${max}.`
        };
    }

    if (numericAge < 18 && drugInfo.safety?.children === "no") {
        return {
            eligible: false,
            reason: "The label suggests this medicine is not safe for children."
        };
    }

    if (numericAge >= 65 && drugInfo.safety?.elderly === "no") {
        return {
            eligible: false,
            reason: "The label suggests caution or avoidance for elderly patients."
        };
    }

    return {
        eligible: true,
        reason: "No strict age exclusion found from the available label data."
    };
}
