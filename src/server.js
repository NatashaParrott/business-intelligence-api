
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { Readable } from "node:stream";
import { createInterface } from "node:readline";

import { authenticate } from "./middleware/authenticate.js";
import companiesHouseRoutes from "./routes/companiesHouse.js";

import {
  searchInsolvencyNotices,
  getCompanyNoticeTimeline
} from "./services/gazette.js";

import { connectToCompanyStream } from "./services/companiesHouseStream.js";
import { normalizeCompanyEvent } from "./services/streamProcessor.js";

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

app.get("/v1/test", (req, res) => {
  res.json({
    success: true,
    message: "Your API gateway is secure and working."
  });
});

// Companies House processed live company events
app.get("/v1/companies/stream", async (req, res) => {
  const controller = new AbortController();

  try {
    const timepoint = req.query.timepoint;

    const upstream = await connectToCompanyStream({
      timepoint,
      signal: controller.signal
    });

    if (!upstream.body) {
      throw new Error("Companies House returned an empty stream");
    }

    // Convert the web stream into a Node.js readable stream.
    const nodeStream = Readable.fromWeb(upstream.body);

    res.status(200);
    res.setHeader("Content-Type", "application/x-ndjson");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders();

    res.on("close", () => {
      if (!res.writableEnded) {
        controller.abort();
        nodeStream.destroy();
      }
    });

    // Read incoming events one line at a time.
    const reader = createInterface({
      input: nodeStream,
      crlfDelay: Infinity
    });

    for await (const line of reader) {
      if (controller.signal.aborted) {
        break;
      }

      // Ignore blank heartbeat lines.
      if (!line.trim()) {
        continue;
      }

      try {
        const record = JSON.parse(line);
        const processedEvent = normalizeCompanyEvent(record);

        res.write(`${JSON.stringify(processedEvent)}\n`);

      } catch (error) {
        console.error(
          "Companies House event processing error:",
          error.message
        );
      }
    }

    if (!res.destroyed) {
      res.end();
    }

  } catch (error) {
    if (controller.signal.aborted) {
      return;
    }

    console.error("Companies House stream error:", error.message);

    if (!res.headersSent) {
      res.status(502).json({
        error: "Unable to connect to the Companies House stream",
        message: error.message
      });
    } else if (!res.destroyed) {
      res.end();
    }
  }
});

// Companies House REST API
app.use("/v1/companies", companiesHouseRoutes);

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

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Business Intelligence API running on port ${PORT}`);
});
