const BASE_URL = "https://api.company-information.service.gov.uk";
const DOCUMENT_BASE_URL = "https://document-api.company-information.service.gov.uk";

const DOCUMENT_FORMATS = [
  "application/pdf",
  "application/json",
  "application/xml",
  "application/xhtml+xml",
  "application/zip",
  "text/csv"
];

// Create Companies House authentication credentials
function getCompaniesHouseCredentials() {
  const apiKey = process.env.CH_REST_KEY;

  if (!apiKey) {
    throw new Error("Companies House API key is not configured");
  }

  return Buffer
    .from(`${apiKey}:`)
    .toString("base64");
}

// Shared Companies House API request
async function fetchCompaniesHouse(endpoint) {
  const credentials = getCompaniesHouseCredentials();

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

// Search companies by name
export async function searchCompanies(
  companyName,
  itemsPerPage = 10,
  startIndex = 0
) {
  const params = new URLSearchParams({
    q: companyName,
    items_per_page: String(itemsPerPage),
    start_index: String(startIndex)
  });

  return fetchCompaniesHouse(`/search/companies?${params.toString()}`);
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
      const documentId = documentMetadata
        ? documentMetadata.split("/").filter(Boolean).pop()
        : null;

      return {
        filingType: item.type || null,
        description: item.description || null,
        filingDate: item.date || null,
        actionDate: item.action_date || null,
        category: item.category || null,
        transactionId: item.transaction_id || null,
        documentId,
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

// Get Companies House document metadata
export async function getCompanyDocumentMetadata(documentId) {
  const credentials = getCompaniesHouseCredentials();

  const response = await fetch(
    `${DOCUMENT_BASE_URL}/document/${encodeURIComponent(documentId)}`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(20000)
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Companies House Document API returned status ${response.status}`
    );
  }

  return response.json();
}

// Get actual Companies House filing document
export async function getCompanyDocumentContent(
  documentId,
  format = "application/pdf"
) {
  if (!DOCUMENT_FORMATS.includes(format)) {
    throw new Error("Unsupported document format");
  }

  const credentials = getCompaniesHouseCredentials();

  const response = await fetch(
    `${DOCUMENT_BASE_URL}/document/${encodeURIComponent(documentId)}/content`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: format
      },
      redirect: "follow",
      signal: AbortSignal.timeout(45000)
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Companies House document download returned status ${response.status}`
    );
  }

  return {
    content: Buffer.from(await response.arrayBuffer()),
    contentType: response.headers.get("content-type") || format
  };
}
