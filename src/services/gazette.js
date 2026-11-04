
const BASE_URL = "https://www.thegazette.co.uk";

// Shared Gazette API request
async function fetchGazette(params) {
  const url = `${BASE_URL}/insolvency/notice/data.json?${params.toString()}`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json"
    },
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    throw new Error(`The Gazette returned status ${response.status}`);
  }

  return response.json();
}

// Convert Gazette feed entries into an array
function getEntries(results) {
  return Array.isArray(results.entry)
    ? results.entry
    : results.entry
      ? [results.entry]
      : [];
}

// Remove HTML and decode common entities
function cleanDescription(content = "") {
  return content
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

// Extract a UK company number from notice content
function extractCompanyNumber(content = "") {
  const description = cleanDescription(content);

  const match = description.match(
    /company\s+number\s*:?\s*\(?\s*([A-Z]{0,2}\s?\d{6,8})/i
  );

  return match
    ? match[1].replace(/\s/g, "").toUpperCase()
    : null;
}

// Find the official Gazette notice link
function getNoticeUrl(notice) {
  const noticeLinks = Array.isArray(notice.link)
    ? notice.link
    : [];

  const officialLink = noticeLinks.find((link) =>
    link["@href"] &&
    /\/notice\/\d+$/.test(link["@href"])
  );

  return officialLink?.["@href"] || null;
}

// Search Gazette insolvency notices by company name or number
export async function searchInsolvencyNotices({
  companyName,
  companyNumber,
  page = 1,
  pageSize = 10
} = {}) {
  const params = new URLSearchParams();

  params.set("results-page", String(page));
  params.set("results-page-size", String(pageSize));
  params.set("sort-by", "latest-date");

  const searchTerm = companyNumber || companyName;

  if (searchTerm) {
    params.set("text", searchTerm);
  }

  return fetchGazette(params);
}

// Retrieve recent insolvency notices across The Gazette
// Supports publication date filtering
export async function getRecentInsolvencyNotices({
  page = 1,
  pageSize = 50,
  startPublishDate,
  endPublishDate
} = {}) {
  const params = new URLSearchParams();

  params.set("results-page", String(page));
  params.set("results-page-size", String(pageSize));
  params.set("sort-by", "latest-date");

  if (startPublishDate) {
    params.set("start-publish-date", startPublishDate);
  }

  if (endPublishDate) {
    params.set("end-publish-date", endPublishDate);
  }

  return fetchGazette(params);
}

// Retrieve company-related notices only
// Notices without an identifiable company number are excluded
export async function getRecentCompanyNotices({
  page = 1,
  pageSize = 50,
  startPublishDate,
  endPublishDate
} = {}) {
  const results = await getRecentInsolvencyNotices({
    page,
    pageSize,
    startPublishDate,
    endPublishDate
  });

  const entries = getEntries(results);

  const companyNotices = entries
    .map((notice) => {
      const description = cleanDescription(notice.content || "");
      const companyNumber = extractCompanyNumber(notice.content || "");

      if (!companyNumber) {
        return null;
      }

      return {
        noticeId: notice.id || null,
        companyName: notice.title || null,
        companyNumber,
        noticeType: notice.category?.["@term"] || null,
        noticeCode: notice["f:notice-code"] || null,
        publishedDate: notice.published || null,
        updatedDate: notice.updated || null,
        status: notice["f:status"] || null,
        description,
        noticeUrl: getNoticeUrl(notice)
      };
    })
    .filter(Boolean);

  return {
    currentPage: Number(results["f:page-number"] || page),
    sourcePageSize: Number(results["f:page-size"] || pageSize),
    sourceTotalNotices: Number(results["f:total"] || 0),
    returnedCompanyNotices: companyNotices.length,
    companyNotices
  };
}

// Convert Gazette notices into a chronological company timeline
export async function getCompanyNoticeTimeline({
  companyNumber,
  companyName,
  page = 1,
  pageSize = 10
} = {}) {
  const results = await searchInsolvencyNotices({
    companyNumber,
    companyName,
    page,
    pageSize
  });

  const entries = getEntries(results);

  const timeline = entries.map((notice) => {
    const description = cleanDescription(notice.content || "");

    return {
      noticeId: notice.id || null,
      companyName: notice.title
        ? notice.title.replace(/\/n/g, "").trim()
        : companyName || null,
      companyNumber: companyNumber || null,
      noticeType: notice.category?.["@term"] || null,
      noticeCode: notice["f:notice-code"] || null,
      publishedDate: notice.published || null,
      updatedDate: notice.updated || null,
      status: notice["f:status"] || null,
      description,
      noticeUrl: getNoticeUrl(notice)
    };
  });

  return {
    companyNumber: companyNumber || null,
    companyName: companyName || null,
    totalNotices: Number(results["f:total"] || 0),
    currentPage: Number(results["f:page-number"] || page),
    pageSize: Number(results["f:page-size"] || pageSize),
    timeline
  };
}
