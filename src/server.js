import express from "express";
import helmet from "helmet";
import cors from "cors";
import { authenticate } from "./middleware/authenticate.js";
import companiesHouseRoutes from "./routes/companiesHouse.js";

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

// Companies House
app.use("/v1/companies", companiesHouseRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Business Intelligence API running on port ${PORT}`);
});
