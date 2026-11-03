import express from "express";
import { getCompany } from "../services/companiesHouse.js";

const router = express.Router();

router.get("/:companyNumber", async (req, res) => {
  try {
    const company = await getCompany(req.params.companyNumber);

    if (!company) {
      return res.status(404).json({
        error: "Company not found"
      });
    }

    res.json({
      success: true,
      source: "Companies House",
      data: company
    });

  } catch (error) {
    console.error("Companies House error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve company information"
    });
  }
});

export default router;
