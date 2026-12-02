
import express from "express";
import helmet from "helmet";
import cors from "cors";

import { authenticate } from "./middleware/authenticate.js";

import companiesHouseRoutes from "./routes/companiesHouse.js";
import officersRoutes from "./routes/officers.js";
import disqualifiedOfficersRoutes from "./routes/disqualifiedOfficers.js";

import {
  searchInsolvencyNotices,
  getCompanyNoticeTimeline,
  getRecentInsolvencyNotices,
  getRecentCompanyNotices
} from "./services/gazette.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Public health check
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    service: "Business Intelligence API"
  });
});

// Secure API routes
app.use("/v1", authenticate);

// API authentication test
app.get("/v1/test", (req, res) => {
  res.json({
    success: true,
    message: "Your API gateway is secure and working."
  });
});

// Companies House routes
app.use("/v1/companies", companiesHouseRoutes);

// Officer search and appointment routes
app.use("/v1/officers", officersRoutes);

// Disqualified officer routes
app.use("/v1/disqualified-officers", disqualifiedOfficersRoutes);

// The Gazette latest insolvency notices
app.get("/v1/gazette/recent", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const pageSize = Math.min(
      100,
      Math.max(1, Number(req.query.pageSize) || 50)
    );

    const startPublishDate = req.query.startPublishDate;
    const endPublishDate = req.query.endPublishDate;

    const notices = await getRecentInsolvencyNotices({
      page,
      pageSize,
      startPublishDate,
      endPublishDate
    });

    res.json({
      success: true,
      source: "The Gazette",
      data: notices
    });
  } catch (error) {
    console.error("The Gazette recent notices error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve recent Gazette notices"
    });
  }
});

// The Gazette company-related notices
app.get("/v1/gazette/company-notices", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const pageSize = Math.min(
      100,
      Math.max(1, Number(req.query.pageSize) || 50)
    );

    const startPublishDate = req.query.startPublishDate;
    const endPublishDate = req.query.endPublishDate;

    const allPages = req.query.allPages === "true";

    const notices = await getRecentCompanyNotices({
      page,
      pageSize,
      startPublishDate,
      endPublishDate,
      allPages
    });

    res.json({
      success: true,
      source: "The Gazette",
      data: notices
    });
  } catch (error) {
    console.error("The Gazette company notices error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve Gazette company notices"
    });
  }
});

// The Gazette insolvency notices search
app.get("/v1/gazette/insolvency", async (req, res) => {
  try {
    const companyNumber = req.query.companyNumber;
    const companyName = req.query.companyName;

    if (!companyNumber && !companyName) {
      return res.status(400).json({
        error: "Please provide a companyName or companyNumber"
      });
    }

    const searchParams = companyNumber
      ? { companyNumber }
      : { companyName };

    const page = Math.max(1, Number(req.query.page) || 1);

    const pageSize = Math.min(
      100,
      Math.max(1, Number(req.query.pageSize) || 10)
    );

    const notices = await searchInsolvencyNotices({
      ...searchParams,
      page,
      pageSize
    });

    res.json({
      success: true,
      source: "The Gazette",
      data: notices
    });
  } catch (error) {
    console.error("The Gazette search error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve Gazette notices"
    });
  }
});

// The Gazette company notice timeline
app.get(
  "/v1/gazette/company/:companyNumber/timeline",
  async (req, res) => {
    try {
      const { companyNumber } = req.params;

      const page = Math.max(1, Number(req.query.page) || 1);

      const pageSize = Math.min(
        100,
        Math.max(1, Number(req.query.pageSize) || 10)
      );

      const timeline = await getCompanyNoticeTimeline({
        companyNumber,
        page,
        pageSize
      });

      res.json({
        success: true,
        source: "The Gazette",
        data: timeline
      });
    } catch (error) {
      console.error("The Gazette timeline error:", error.message);

      res.status(502).json({
        error: "Unable to retrieve the company notice timeline"
      });
    }
  }
);

// Start API server
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Business Intelligence API running on port ${PORT}`);
});
