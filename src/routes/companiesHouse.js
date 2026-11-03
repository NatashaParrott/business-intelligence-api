import express from "express";
import {
  getCompany,
  getCompanyOfficers
} from "../services/companiesHouse.js";

const router = express.Router();

// Get company information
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

// Get company directors and officers
router.get("/:companyNumber/officers", async (req, res) => {
  try {
    const officers = await getCompanyOfficers(
      req.params.companyNumber
    );

    res.json({
      success: true,
      source: "Companies House",
      data: officers
    });

  } catch (error) {
    console.error("Companies House officers error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve company officers"
    });
  }
});

export default router;
