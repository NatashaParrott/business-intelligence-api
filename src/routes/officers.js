import express from "express";

import {
  searchOfficers,
  getOfficerAppointments
} from "../services/companiesHouse.js";

const router = express.Router();

// Search for officers by name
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

    const result = await searchOfficers(
      String(q).trim(),
      itemsPerPage,
      startIndex
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Retrieve all available company appointments for an officer
router.get("/:officerId/appointments", async (req, res, next) => {
  try {
    const { officerId } = req.params;
    const { items_per_page, start_index } = req.query;

    const itemsPerPage = items_per_page
      ? Number(items_per_page)
      : 100;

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

    const result = await getOfficerAppointments(
      officerId,
      itemsPerPage,
      startIndex
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
