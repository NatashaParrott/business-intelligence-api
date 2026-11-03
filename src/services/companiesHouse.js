const BASE_URL = "https://api.company-information.service.gov.uk";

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

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Companies House returned status ${response.status}`
    );
  }

  return response.json();
}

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
    throw new Error(
      `Companies House returned status ${response.status}`
    );
  }

  return response.json();
}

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

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Companies House returned status ${response.status}`
    );
  }

  return response.json();
}
