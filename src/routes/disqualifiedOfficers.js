import express from "express";

import {
  searchDisqualifiedOfficers,
  getNaturalOfficerDisqualifications,
  getCorporateOfficerDisqualifications
} from "../services/companiesHouse.js";

const router = express.Router();

// Search the disqualified officers register
router.get("/search", async (req, res, next) => {
  try {
    const { q, items_per_page, start_index } = req.query;

    if (!q || !String(q).trim()) {
      return res.status(400).json({
        error: "Missing required query parameter: q"
      });
    }

    const itemsPerPage = items_per_page
      ? Number(items_per_page)
      : 10;

    const startIndex = start_index
      ? Number(start_index)
      : 0;

    if (
      !Number.isInteger(itemsPerPage) ||
      itemsPerPage < 1 ||
      itemsPerPage > 100
    ) {
      return res.status(400).json({
        error: "items_per_page must be a number between 1 and 100"
      });
    }

    if (!Number.isInteger(startIndex) || startIndex < 0) {
      return res.status(400).json({
        error: "start_index must be a non-negative number"
      });
    }

    const result = await searchDisqualifiedOfficers(
      String(q).trim(),
      itemsPerPage,
      startIndex
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get natural person's disqualification details
router.get("/natural/:officerId", async (req, res, next) => {
  try {
    const result = await getNaturalOfficerDisqualifications(
      req.params.officerId
    );

    if (!result) {
      return res.status(404).json({
        error: "Natural officer disqualification record not found"
      });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get corporate officer's disqualification details
router.get("/corporate/:officerId", async (req, res, next) => {
  try {
    const result = await getCorporateOfficerDisqualifications(
      req.params.officerId
    );

    if (!result) {
      return res.status(404).json({
        error: "Corporate officer disqualification record not found"
      });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
