
const BASE_URL = "https://api.company-information.service.gov.uk";

// Get company information
export async function getCompany(companyNumber) {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  const credentials = Buffer
    .from(`${apiKey}:`)
    .toString("base64");

  const response = await fetch(
    `${BASE_URL}/company/${encodeURIComponent(companyNumber)}`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(15000)
    }
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Companies House returned status ${response.status}`);
  }

  return response.json();
}

// Get company directors and officers
export async function getCompanyOfficers(companyNumber) {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  const credentials = Buffer
    .from(`${apiKey}:`)
    .toString("base64");

  const response = await fetch(
    `${BASE_URL}/company/${encodeURIComponent(companyNumber)}/officers`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(15000)
    }
  );

  if (!response.ok) {
    throw new Error(`Companies House returned status ${response.status}`);
  }

  return response.json();
}

// Get Persons with Significant Control (PSC)
export async function getCompanyPSC(companyNumber) {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  const credentials = Buffer
    .from(`${apiKey}:`)
    .toString("base64");

  const response = await fetch(
    `${BASE_URL}/company/${encodeURIComponent(companyNumber)}/persons-with-significant-control`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(15000)
    }
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Companies House returned status ${response.status}`);
  }

  return response.json();
}

// Get company filing history
export async function getCompanyFilingHistory(companyNumber) {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  const credentials = Buffer
    .from(`${apiKey}:`)
    .toString("base64");

  const response = await fetch(
    `${BASE_URL}/company/${encodeURIComponent(companyNumber)}/filing-history`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(15000)
    }
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Companies House returned status ${response.status}`);
  }

  return response.json();
}

// Get company charges
export async function getCompanyCharges(companyNumber) {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  const credentials = Buffer
    .from(`${apiKey}:`)
    .toString("base64");

  const response = await fetch(
    `${BASE_URL}/company/${encodeURIComponent(companyNumber)}/charges`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(15000)
    }
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Companies House returned status ${response.status}`);
  }

  return response.json();
}

// Get company insolvency information
export async function getCompanyInsolvency(companyNumber) {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  const credentials = Buffer
    .from(`${apiKey}:`)
    .toString("base64");

  const response = await fetch(
    `${BASE_URL}/company/${encodeURIComponent(companyNumber)}/insolvency`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(15000)
    }
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Companies House returned status ${response.status}`);
  }

  return response.json();
}
