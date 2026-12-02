import express from "express";

import {
  searchCompanies,
  getCompany,
  getCompanyOfficers,
  getCompanyPSC,
  getCompanyPSCStatements,
  getCompanyFilingHistory,
  getCompanyCharges,
  getCompanyInsolvency,
  getCompanyAddressHistory,
  getCompanyDocumentMetadata,
  getCompanyDocumentContent,
  getCompanyInsolvencyDocuments,
  getCompanyRegisters,
  getCompanyUKEstablishments
} from "../services/companiesHouse.js";

const router = express.Router();

// Search companies by name
router.get("/search", async (req, res, next) => {
  try {
    const { q, items_per_page, start_index } = req.query;

    if (!q) {
      return res.status(400).json({
        error: "Missing required query parameter: q"
      });
    }

    const result = await searchCompanies(
      q,
      items_per_page ? Number(items_per_page) : 10,
      start_index ? Number(start_index) : 0
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get company profile
router.get("/:companyNumber", async (req, res, next) => {
  try {
    const result = await getCompany(req.params.companyNumber);

    if (!result) {
      return res.status(404).json({ error: "Company not found" });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get company address history
router.get("/:companyNumber/address-history", async (req, res, next) => {
  try {
    const result = await getCompanyAddressHistory(req.params.companyNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Discover potentially relevant insolvency filings
router.get("/:companyNumber/insolvency-documents", async (req, res, next) => {
  try {
    const result = await getCompanyInsolvencyDocuments(
      req.params.companyNumber
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get company filing history
router.get("/:companyNumber/filing-history", async (req, res, next) => {
  try {
    const itemsPerPage = req.query.items_per_page
      ? Number(req.query.items_per_page)
      : 25;

    const startIndex = req.query.start_index
      ? Number(req.query.start_index)
      : 0;

    const result = await getCompanyFilingHistory(
      req.params.companyNumber,
      itemsPerPage,
      startIndex
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get company registers
router.get("/:companyNumber/registers", async (req, res, next) => {
  try {
    const result = await getCompanyRegisters(req.params.companyNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get UK establishments
router.get("/:companyNumber/uk-establishments", async (req, res, next) => {
  try {
    const result = await getCompanyUKEstablishments(
      req.params.companyNumber
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get PSC register
router.get("/:companyNumber/psc", async (req, res, next) => {
  try {
    const result = await getCompanyPSC(req.params.companyNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get PSC statements
router.get("/:companyNumber/psc-statements", async (req, res, next) => {
  try {
    const result = await getCompanyPSCStatements(req.params.companyNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get company officers
router.get("/:companyNumber/officers", async (req, res, next) => {
  try {
    const result = await getCompanyOfficers(req.params.companyNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get company charges
router.get("/:companyNumber/charges", async (req, res, next) => {
  try {
    const result = await getCompanyCharges(req.params.companyNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get company insolvency information
router.get("/:companyNumber/insolvency", async (req, res, next) => {
  try {
    const result = await getCompanyInsolvency(req.params.companyNumber);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get filing document metadata
router.get("/:companyNumber/documents/:documentId", async (req, res, next) => {
  try {
    const result = await getCompanyDocumentMetadata(
      req.params.documentId
    );

    if (!result) {
      return res.status(404).json({ error: "Document not found" });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Get filing document content
router.get(
  "/:companyNumber/documents/:documentId/content",
  async (req, res, next) => {
    try {
      const format = req.query.format || "application/pdf";

      const result = await getCompanyDocumentContent(
        req.params.documentId,
        format
      );

      if (!result) {
        return res.status(404).json({ error: "Document not found" });
      }

      res.set("Content-Type", result.contentType);
      res.send(result.content);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
