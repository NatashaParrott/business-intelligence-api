
const BASE_URL = "https://api.company-information.service.gov.uk";
const DOCUMENT_BASE_URL = "https://document-api.company-information.service.gov.uk";

// Shared Companies House API request
async function fetchCompaniesHouse(endpoint) {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  const credentials = Buffer
    .from(`${apiKey}:`)
    .toString("base64");

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Authorization: `Basic ${credentials}`,
      Accept: "application/json"
    },
    signal: AbortSignal.timeout(15000)
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Companies House returned status ${response.status}`);
  }

  return response.json();
}

// Get company information
export async function getCompany(companyNumber) {
  return fetchCompaniesHouse(
    `/company/${encodeURIComponent(companyNumber)}`
  );
}

// Get company directors and officers
export async function getCompanyOfficers(companyNumber) {
  return fetchCompaniesHouse(
    `/company/${encodeURIComponent(companyNumber)}/officers`
  );
}

// Get Persons with Significant Control (PSC)
export async function getCompanyPSC(companyNumber) {
  return fetchCompaniesHouse(
    `/company/${encodeURIComponent(companyNumber)}/persons-with-significant-control`
  );
}

// Get company filing history
export async function getCompanyFilingHistory(companyNumber) {
  return fetchCompaniesHouse(
    `/company/${encodeURIComponent(companyNumber)}/filing-history`
  );
}

// Get company charges
export async function getCompanyCharges(companyNumber) {
  return fetchCompaniesHouse(
    `/company/${encodeURIComponent(companyNumber)}/charges`
  );
}

// Get company insolvency information
export async function getCompanyInsolvency(companyNumber) {
  return fetchCompaniesHouse(
    `/company/${encodeURIComponent(companyNumber)}/insolvency`
  );
}

// Get company registered office address history
export async function getCompanyAddressHistory(companyNumber) {
  const [company, filingHistory] = await Promise.all([
    getCompany(companyNumber),
    getCompanyFilingHistory(companyNumber)
  ]);

  if (!company) {
    return null;
  }

  const items = filingHistory?.items || [];

  // Identify registered office address change filings
  const addressChangeFilings = items
    .filter((item) => {
      const filingType = (item.type || "").toUpperCase();
      const description = (item.description || "").toLowerCase();

      return (
        filingType === "AD01" ||
        description.includes("registered office address")
      );
    })
    .map((item) => {
      const documentMetadata = item.links?.document_metadata || null;

      return {
        filingType: item.type || null,
        description: item.description || null,
        filingDate: item.date || null,
        actionDate: item.action_date || null,
        category: item.category || null,
        transactionId: item.transaction_id || null,
        documentMetadata: documentMetadata
          ? new URL(documentMetadata, DOCUMENT_BASE_URL).toString()
          : null
      };
    })
    .sort((a, b) => {
      return new Date(b.filingDate || 0) - new Date(a.filingDate || 0);
    });

  return {
    companyNumber: company.company_number || companyNumber,
    companyName: company.company_name || null,
    currentRegisteredAddress: company.registered_office_address || null,
    addressChangeCount: addressChangeFilings.length,
    addressChangeFilings
  };
}
