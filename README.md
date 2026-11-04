# Business Intelligence API

A central API gateway providing access to UK company information from Companies House and The Gazette.

## What this API provides

The gateway allows authorised developers to retrieve:

- **Companies House:** Company profiles, directors, persons with significant control (PSC), filing history, charges, insolvency information and registered address history.
- **Company documents:** Retrieve document metadata and download available documents, including PDF and XHTML accounts.
- **The Gazette:** Search recent notices, company notices and insolvency notices, and retrieve company notice timelines.

## API Base URL

`https://business-intelligence-api.onrender.com`

## Authentication

All API endpoints under `/v1` require a Bearer token.

Set the following HTTP header:

`Authorization: Bearer YOUR_GATEWAY_API_KEY`

The API key should be supplied securely by the gateway administrator. Do not expose it in frontend code or public repositories.

## API Documentation

For the full list of endpoints, parameters, response examples and integration guidance, see:

[**API Documentation →**](./API_DOCUMENTATION.md)

## Health Check

The public health endpoint is:

`GET /health`

## Important

- The gateway retrieves information from Companies House and The Gazette.
- The gateway does not store company records or notices.
- Data storage, scheduling, deduplication and website integration are handled separately by the consuming application.
- Companies House data is subject to the source API's availability and access requirements.
