export function firstSentence(blocks, fallback) {
    if (!Array.isArray(blocks) || blocks.length === 0) {
        return fallback;
    }

    const merged = blocks.join(" ").replace(/\s+/g, " ").trim();
    if (!merged) {
        return fallback;
    }

    const sentence = merged.split(/[.!?]/).find(Boolean);
    return sentence ? `${sentence.trim()}.` : merged;
}

export function buildAgeLimit(record) {
    const pediatric = firstSentence(record.pediatric_use, "Pediatric guidance not specified.");
    const geriatric = firstSentence(record.geriatric_use, "Geriatric guidance not specified.");
    return `${pediatric} ${geriatric}`.trim();
}
