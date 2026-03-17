import { Router } from "express";
import axios from "axios";
import { getDrugInformation } from "../services/drugInfoService.js";
import { checkAgeEligibility } from "../utils/ageEligibility.js";

const OPENFDA_BASE_URL = process.env.OPENFDA_BASE_URL || "https://api.fda.gov/drug/label.json";
const router = Router();

router.get("/drug/autocomplete", async (req, res) => {
    const q = req.query.q?.trim() ?? "";

    if (q.length < 2) {
        return res.json([]);
    }

    const normalized = q.replace(/[^a-zA-Z0-9\s-]/g, " ").trim();

    try {
        const response = await axios.get(OPENFDA_BASE_URL, {
            params: {
                search: `openfda.brand_name:${normalized}*+openfda.generic_name:${normalized}*`,
                limit: 10
            },
            timeout: 8000
        });

        const results = response.data?.results || [];
        const names = results
            .flatMap((item) => [
                ...(item.openfda?.brand_name || []),
                ...(item.openfda?.generic_name || [])
            ])
            .map((n) => n.trim())
            .filter(Boolean);

        const unique = [...new Set(names)].slice(0, 8);
        return res.json(unique);
    } catch (error) {
        if (error.response?.status === 404) {
            return res.json([]);
        }

        return res.status(502).json({
            message: "Failed to fetch autocomplete suggestions.",
            details: error.message
        });
    }
});

router.get("/drug/:name", async (req, res) => {
    const name = req.params.name?.trim();

    if (!name) {
        return res.status(400).json({ message: "Drug name is required." });
    }

    try {
        const result = await getDrugInformation(name);

        if (!result) {
            return res.status(404).json({
                message: "Drug data not found in OpenFDA.",
                drug_name: name
            });
        }

        return res.json(result);
    } catch (error) {
        const status = error.status || 500;

        let message = "Internal server error while processing drug information.";
        if (status === 400) {
            message = "Invalid drug name.";
        } else if (status === 502) {
            message = "Failed to fetch data from OpenFDA.";
        }

        return res.status(status).json({
            message,
            details: error.details || error.message
        });
    }
});

router.post("/drug/check-age", async (req, res) => {
    const { drug_name, patient_age } = req.body;

    if (!drug_name || patient_age === undefined) {
        return res.status(400).json({
            message: "Both drug_name and patient_age are required."
        });
    }

    const result = await checkAgeEligibility(drug_name, patient_age);
    return res.json(result);
});

export default router;
