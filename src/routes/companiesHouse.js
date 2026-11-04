
import express from "express";

import {
  getCompany,
  getCompanyOfficers,
  getCompanyPSC,
  getCompanyFilingHistory,
  getCompanyCharges,
  getCompanyInsolvency,
  getCompanyAddressHistory,
  getCompanyDocumentMetadata,
  getCompanyDocumentContent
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

// Get company registered address history
router.get("/:companyNumber/address-history", async (req, res) => {
  try {
    const history = await getCompanyAddressHistory(
      req.params.companyNumber
    );

    if (!history) {
      return res.status(404).json({
        error: "Company not found"
      });
    }

    res.json({
      success: true,
      source: "Companies House",
      data: history
    });

  } catch (error) {
    console.error("Companies House address history error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve company address history"
    });
  }
});

// Get filing document metadata
router.get(
  "/:companyNumber/documents/:documentId",
  async (req, res) => {
    try {
      const metadata = await getCompanyDocumentMetadata(
        req.params.documentId
      );

      if (!metadata) {
        return res.status(404).json({
          error: "Filing document not found"
        });
      }

      res.json({
        success: true,
        source: "Companies House",
        data: metadata
      });

    } catch (error) {
      console.error("Companies House document metadata error:", error.message);

      res.status(502).json({
        error: "Unable to retrieve filing document metadata"
      });
    }
  }
);

// Download filing document
router.get(
  "/:companyNumber/documents/:documentId/content",
  async (req, res) => {
    try {
      const format = req.query.format || "application/pdf";

      const document = await getCompanyDocumentContent(
        req.params.documentId,
        format
      );

      if (!document) {
        return res.status(404).json({
          error: "Filing document not found"
        });
      }

      res.setHeader("Content-Type", document.contentType);
      res.setHeader("Content-Disposition", "inline");

      res.send(document.content);

    } catch (error) {
      console.error("Companies House document download error:", error.message);

      res.status(502).json({
        error: "Unable to download filing document"
      });
    }
  }
);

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

// Get Persons with Significant Control (PSC)
router.get("/:companyNumber/psc", async (req, res) => {
  try {
    const psc = await getCompanyPSC(req.params.companyNumber);

    res.json({
      success: true,
      source: "Companies House",
      data: psc
    });

  } catch (error) {
    console.error("Companies House PSC error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve PSC information"
    });
  }
});

// Get company filing history
router.get("/:companyNumber/filing-history", async (req, res) => {
  try {
    const history = await getCompanyFilingHistory(
      req.params.companyNumber
    );

    if (!history) {
      return res.status(404).json({
        error: "Filing history not found"
      });
    }

    res.json({
      success: true,
      source: "Companies House",
      data: history
    });

  } catch (error) {
    console.error("Companies House filing history error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve filing history"
    });
  }
});

// Get company charges
router.get("/:companyNumber/charges", async (req, res) => {
  try {
    const charges = await getCompanyCharges(
      req.params.companyNumber
    );

    res.json({
      success: true,
      source: "Companies House",
      data: charges
    });

  } catch (error) {
    console.error("Companies House charges error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve company charges"
    });
  }
});

// Get company insolvency information
router.get("/:companyNumber/insolvency", async (req, res) => {
  try {
    const insolvency = await getCompanyInsolvency(
      req.params.companyNumber
    );

    res.json({
      success: true,
      source: "Companies House",
      data: insolvency
    });

  } catch (error) {
    console.error("Companies House insolvency error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve insolvency information"
    });
  }
});

export default router;
