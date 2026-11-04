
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

  const entries = Array.isArray(results.entry)
    ? results.entry
    : results.entry
      ? [results.entry]
      : [];

  const timeline = entries.map((notice) => {
    const noticeLinks = Array.isArray(notice.link)
      ? notice.link
      : [];

    const officialLink = noticeLinks.find((link) =>
      link["@href"] &&
      /\/notice\/\d+$/.test(link["@href"])
    );

    const description = (notice.content || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();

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
      noticeUrl: officialLink?.["@href"] || null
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
