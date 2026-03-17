import { Router } from "express";
import { addSearchHistory } from "../db.js";
import { getDrugAutocomplete, getDrugInfo } from "../services/openfdaService.js";
import { checkAgeEligibility } from "../utils/drugParser.js";

const router = Router();

router.get("/search", async (req, res) => {
  const { name } = req.query;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Medicine name is required." });
  }

  try {
    const info = await getDrugInfo(name);
    addSearchHistory(name.trim());

    if (!info) {
      return res.status(404).json({ message: "No medicine label found." });
    }

    return res.json(info);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch medicine information.",
      details: error.message
    });
  }
});

router.get("/autocomplete", async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return res.json([]);
  }

  try {
    const suggestions = await getDrugAutocomplete(q);
    return res.json(suggestions);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch suggestions.",
      details: error.message
    });
  }
});

router.post("/check-age", async (req, res) => {
  const { age, medicineName } = req.body;

  if (age === undefined || !medicineName) {
    return res.status(400).json({ message: "age and medicineName are required." });
  }

  try {
    const info = await getDrugInfo(medicineName);
    if (!info) {
      return res.status(404).json({ message: "No medicine label found." });
    }

    const result = checkAgeEligibility(info, age);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to evaluate age eligibility.",
      details: error.message
    });
  }
});

export default router;
