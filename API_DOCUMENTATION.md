# Business Intelligence API Gateway
## Developer Integration Guide

**Gateway:** `https://business-intelligence-api.onrender.com`

**API version:** v1

**Data sources:**
- Companies House
- The Gazette

**Purpose:** Provide one API gateway through which the website can retrieve UK company information, company filings, financial documents and Gazette notices.

---

# 1. How the API works

The gateway provides a single connection point to two external data sources.

The website developer makes requests to the gateway rather than connecting directly to Companies House or The Gazette.

The gateway retrieves the requested information and returns it to the website.

The website is responsible for:
- Storing company profiles and related information.
- Managing company records.
- Storing and managing Gazette notices.
- Processing and extracting financial information from accounts documents.
- Managing its own database and internal workflows.

The gateway does not maintain a separate company database.

## 2. Authentication

All `/v1` endpoints require the gateway API key.

**Authentication method:** Bearer Token

**HTTP header:**

```http
Authorization: Bearer YOUR_GATEWAY_API_KEY
```

The developer should store the gateway API key securely on the server side. It must not be exposed in public-facing website code or browser requests.

The gateway API key is separate from the underlying Companies House API key.

The Companies House API key remains stored securely within the gateway.

## 3. Base URL

```text
https://business-intelligence-api.onrender.com/v1
```

All endpoints below are relative to this base URL.

---

# 4. Companies House API endpoints

## 4.1 Company profile

**Endpoint**

```http
GET /companies/{companyNumber}
```

Retrieves the company's main Companies House profile.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886
```

**Information returned includes:**
- Company number
- Company name
- Company status
- Incorporation date
- Registered office address
- SIC codes / nature of business
- Company type
- Accounts information
- Confirmation statement information

**Example response structure**

```json
{
  "success": true,
  "source": "Companies House",
  "data": {
    "company_number": "15141886",
    "company_name": "SPRINGS BFD LTD",
    "company_status": "active",
    "date_of_creation": "2023-09-15",
    "registered_office_address": {},
    "sic_codes": ["56102"]
  }
}
```

The example is illustrative. The actual response includes the fields supplied by Companies House.

## 4.2 Company directors and officers

**Endpoint**

```http
GET /companies/{companyNumber}/officers
```

Retrieves the company's officer information, including directors.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/officers
```

**Information returned includes:**
- Officer name
- Officer role
- Appointment date
- Resignation date, where applicable
- Correspondence address
- Nationality, where available
- Date of birth information, where available
- Officer identification information

The website can use this information to create director records associated with a company.

## 4.3 Persons with Significant Control (PSC)

**Endpoint**

```http
GET /companies/{companyNumber}/psc
```

Retrieves information about individuals or entities with significant control.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/psc
```

**Information returned can include:**
- PSC name
- Nature of control
- Ownership percentage bands
- Voting rights percentage bands
- Appointment date
- Nationality
- Country of residence
- Correspondence address
- Notification status

## 4.4 Filing history

**Endpoint**

```http
GET /companies/{companyNumber}/filing-history
```

Retrieves the company's filing history.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/filing-history
```

**Information returned includes:**
- Filing transaction ID
- Filing type
- Filing date
- Filing category
- Filing description
- Description values
- Number of pages
- Document metadata link, where available

This endpoint is particularly useful for identifying:
- Accounts filings
- Confirmation statements
- Registered office changes
- Director appointments and resignations
- Incorporation documents
- Other company submissions

Where a filing has a `document_metadata` link, the document can be retrieved through the gateway's document endpoints.

## 4.5 Company charges

**Endpoint**

```http
GET /companies/{companyNumber}/charges
```

Retrieves information about registered company charges.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/charges
```

**Information returned can include:**
- Charge code
- Charge status
- Creation date
- Registration date
- Persons entitled
- Secured details
- Charge description

A company with no registered charges may return an empty items collection.

## 4.6 Company insolvency information

**Endpoint**

```http
GET /companies/{companyNumber}/insolvency
```

Retrieves insolvency information recorded by Companies House.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/insolvency
```

This is separate from Gazette notices. The website can use both sources to build a broader insolvency information view.

## 4.7 Registered address history

**Endpoint**

```http
GET /companies/{companyNumber}/address-history
```

Retrieves the company's current registered address alongside identified registered office address change filings.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/address-history
```

**Information returned includes:**
- Company number
- Company name
- Current registered address
- Number of identified address changes
- Address change filing dates
- Previous and new address information, where available
- Filing document references

This allows the website to display a company's registered address history rather than just its current address.


## 4.8 Search companies by name

**Endpoint**

```http
GET /companies/search?q={companyName}
```

Allows the website to search Companies House using a company name rather than requiring the director to know their company registration number.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/search?q=SPRINGS%20BFD%20LTD
```

**Query parameters**

| Parameter | Purpose |
|---|---|
| `q` | Company name to search for (minimum 2 characters) |
| `itemsPerPage` | Number of results to return (default 10, maximum 20) |
| `startIndex` | Starting position for pagination (default 0) |

**Information returned can include:**
- Company name
- Company registration number
- Company status
- Company type
- Incorporation date
- Registered address
- Address snippet

**Example response structure**

```json
{
  "success": true,
  "source": "Companies House",
  "searchTerm": "SPRINGS BFD LTD",
  "data": {
    "items": [
      {
        "title": "SPRINGS BFD LTD",
        "company_number": "15141886",
        "company_status": "active",
        "company_type": "ltd",
        "date_of_creation": "2023-09-15",
        "address_snippet": "2 St. Marys Gate, Chesterfield, England, S41 7TD"
      }
    ]
  }
}
```

The example is illustrative. Actual results contain the fields returned by Companies House.

**Recommended website workflow**

1. Director enters their company name.
2. Website sends the search request to the gateway.
3. Website displays matching companies.
4. Director selects the correct company.
5. Website saves the selected company registration number.
6. Website uses that registration number to retrieve the full company profile and associated information using the existing gateway endpoints.

**Important:** Use the returned `company_number` as the company's unique identifier. Preserve it exactly as returned, including any letter prefixes.

---

# 5. Companies House document endpoints

The gateway also supports retrieval of the actual documents filed with Companies House.

This is important because the developer does not need to expose or use the underlying Companies House document API credentials.

## 5.1 Document metadata

**Endpoint**

```http
GET /companies/{companyNumber}/documents/{documentId}
```

Retrieves information about a specific filing document.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/documents/NX0CB2ed1q37u_n-wF5yvZilPqdr2cUXRFArJrrcT_E
```

**Metadata can include:**
- Company number
- Barcode
- Document category
- Filing date information
- Number of pages
- Filename
- Document creation date
- Document links
- Available document formats
- Content length for each available format

**Example response**

```json
{
  "success": true,
  "source": "Companies House",
  "data": {
    "company_number": "15141886",
    "category": "accounts",
    "resources": {
      "application/pdf": {
        "content_length": 28446
      },
      "application/xhtml+xml": {
        "content_length": 23731
      }
    }
  }
}
```

The available formats vary by document.

## 5.2 Download document content

**Endpoint**

```http
GET /companies/{companyNumber}/documents/{documentId}/content
```

Downloads the actual document content.

**Example – PDF**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/documents/NX0CB2ed1q37u_n-wF5yvZilPqdr2cUXRFArJrrcT_E/content
```

PDF is the default format.

**Example – XHTML**

```http
GET https://business-intelligence-api.onrender.com/v1/companies/15141886/documents/NX0CB2ed1q37u_n-wF5yvZilPqdr2cUXRFArJrrcT_E/content?format=application/xhtml%2Bxml
```

**Supported format values in the gateway:**

| Format | MIME type |
|---|---|
| PDF | `application/pdf` |
| JSON | `application/json` |
| XML | `application/xml` |
| XHTML | `application/xhtml+xml` |
| ZIP | `application/zip` |
| CSV | `text/csv` |

Important: the gateway accepts these format values, but this does not mean every document is available in every format. The developer should check the document metadata first.

**Response behaviour**

Unlike the other endpoints, this endpoint returns the document itself as binary content, with its corresponding `Content-Type` header.

The website can:
- Download and store the original PDF.
- Display a PDF within the website.
- Retrieve XHTML and parse its contents.
- Extract financial information from Inline XBRL data where available.

### Important: extracting financial data

For accounts documents, XHTML can contain structured Inline XBRL information.

This can allow the website to extract financial values rather than relying on PDF text extraction.

For example, a micro-entity accounts document may contain:
- Fixed assets
- Current assets
- Creditors
- Net current assets
- Total net assets
- Capital and reserves
- Accounting period
- Director signing the accounts

The XHTML document should be parsed by the website's backend. The original document should also be retained if the website needs to display or download it later.

---

# 6. The Gazette API endpoints

The gateway also provides access to The Gazette's public notice feed.

The Gazette is a separate source from Companies House and can provide notices relating to insolvency and other company events.

## 6.1 Recent Gazette notices

**Endpoint**

```http
GET /gazette/recent
```

Retrieves recent notices from The Gazette.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/recent
```

The endpoint supports pagination and date filtering.

**Example with date filters**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/recent?startPublishDate=2026-11-03&endPublishDate=2026-11-04
```

**Query parameters**

| Parameter | Purpose |
|---|---|
| `page` | Selects the result page |
| `pageSize` | Controls the number of results requested per page |
| `startPublishDate` | Sets the beginning of the publication date range |
| `endPublishDate` | Sets the end of the publication date range |

## 6.2 Recent company notices

**Endpoint**

```http
GET /gazette/company-notices
```

Retrieves Gazette notices identified as relating to companies.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/company-notices
```

**Example with date filtering**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/company-notices?startPublishDate=2026-11-03&endPublishDate=2026-11-04
```

**Example retrieving all pages**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/company-notices?startPublishDate=2026-11-03&endPublishDate=2026-11-04&pageSize=100&allPages=true
```

**Query parameters**

| Parameter | Purpose |
|---|---|
| `page` | Selects the result page |
| `pageSize` | Controls the number of results requested per page |
| `startPublishDate` | Sets the beginning of the publication date range |
| `endPublishDate` | Sets the end of the publication date range |
| `allPages` | When `true`, retrieves all available source pages for the requested search |

The all-pages option is useful when the website needs to retrieve a complete date range rather than just the first page.

The gateway normalises and deduplicates the returned notices.

**Information can include:**
- Gazette notice ID
- Notice title
- Notice type
- Publication date
- Company name
- Company number, where identified
- Notice description
- Gazette notice URL

The developer should retain the original notice ID as a unique reference when saving notices.

## 6.3 Search insolvency notices

**Endpoint**

```http
GET /gazette/insolvency
```

Retrieves insolvency-related notices.

**Example – search by company number**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/insolvency?companyNumber=15141886
```

**Example – search by company name**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/insolvency?companyName=SPRINGS%20BFD%20LTD
```

**Query parameters**

| Parameter | Purpose |
|---|---|
| `companyNumber` | Searches using a company registration number |
| `companyName` | Searches using a company name |
| `page` | Selects the result page |
| `pageSize` | Controls the number of results requested per page |

## 6.4 Company Gazette notice timeline

**Endpoint**

```http
GET /gazette/company/{companyNumber}/timeline
```

Retrieves Gazette notices associated with a particular company.

**Example**

```http
GET https://business-intelligence-api.onrender.com/v1/gazette/company/15141886/timeline
```

This can be used to display a company's Gazette notice history within its profile.

Information can include:
- Notice ID
- Notice title
- Notice type
- Publication date
- Company details
- Notice description
- Original Gazette notice reference or URL

---

# 7. Suggested website integration

The following is a suggested way to organise the retrieved information in the website.

## Company profile

When a company is added to the website, the developer can retrieve:

1. Company profile.
2. Directors and officers.
3. Persons with Significant Control.
4. Filing history.
5. Charges.
6. Insolvency information.
7. Registered address history.
8. Relevant Gazette notices.

These should be stored as related records linked to the company's Companies House registration number.

## Company documents

When the website retrieves filing history, it can identify documents that have a document metadata reference.

The suggested process is:

1. Retrieve filing history.
2. Identify filings with `document_metadata`.
3. Retrieve document metadata.
4. Check which document formats are available.
5. Download the preferred format.
6. Store the original document.
7. If XHTML is available, parse the financial information.
8. Link the document and extracted data to the relevant company and filing.

## Gazette notices

For Gazette information:

1. Request notices for the required date range.
2. Retrieve all pages where a complete date range is required.
3. Match notices to companies using company registration numbers wherever available.
4. Save the original Gazette notice ID.
5. Avoid creating duplicate notices when the same notice is retrieved again.
6. Link each notice to the relevant company profile.

---

# 8. Important technical considerations

### API credentials
Only the gateway API key should be supplied to the website developer. The underlying Companies House API key must remain private within the gateway.

### Document formats
Always check metadata before requesting a particular format. A document may support PDF and XHTML, while another may only support PDF.

### Binary responses
The document content endpoint returns binary data, not the standard JSON response wrapper. The website backend must handle this appropriately.

### Missing information
Some companies will have no charges, no insolvency records, no PSC records or no available documents. An empty result does not necessarily indicate an API failure.

### Company identification
Use the Companies House company number as the primary company identifier. Company names can change and should not be used as the sole unique identifier.

### Source attribution
Keep track of whether information came from Companies House or The Gazette. This is particularly important when combining information from both sources.

### API version
All current gateway endpoints are under `/v1`. This provides a consistent versioned interface for the website.

---

# 9. Gateway endpoint reference

| Source | Endpoint | Purpose |
|---|---|---|
| Companies House | `GET /companies/search` | Search companies by name |
| Companies House | `GET /companies/{companyNumber}` | Company profile |
| Companies House | `GET /companies/{companyNumber}/officers` | Directors and officers |
| Companies House | `GET /companies/{companyNumber}/psc` | Persons with Significant Control |
| Companies House | `GET /companies/{companyNumber}/filing-history` | Filing history |
| Companies House | `GET /companies/{companyNumber}/charges` | Registered charges |
| Companies House | `GET /companies/{companyNumber}/insolvency` | Insolvency information |
| Companies House | `GET /companies/{companyNumber}/address-history` | Registered address history |
| Companies House | `GET /companies/{companyNumber}/documents/{documentId}` | Document metadata |
| Companies House | `GET /companies/{companyNumber}/documents/{documentId}/content` | Document download |
| The Gazette | `GET /gazette/recent` | Recent Gazette notices |
| The Gazette | `GET /gazette/company-notices` | Company-related notices |
| The Gazette | `GET /gazette/insolvency` | Insolvency notices |
| The Gazette | `GET /gazette/company/{companyNumber}/timeline` | Company notice timeline |

---

# 10. Final integration objective

The gateway is intended to give the website developer one secure API connection for accessing Companies House and The Gazette.

The developer can use this connection to build a central company intelligence system containing:

- Company registration information.
- Director and ownership information.
- Company filing history.
- Registered office address history.
- Charges and insolvency information.
- Original company filing documents.
- Structured financial information extracted from accounts.
- Gazette notices and insolvency events.

**Gateway URL:** `https://business-intelligence-api.onrender.com`

**API version:** `/v1`

**Authentication:** Bearer Token

**Data storage:** Managed by the website, not the gateway.

**Underlying API credentials:** Managed privately by the gateway.
