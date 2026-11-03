
const BASE_URL = "https://www.thegazette.co.uk";

// Search Gazette insolvency notices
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

  if (companyName) {
    params.set("text", companyName);
  }

  if (companyNumber) {
    params.set("text", companyNumber);
  }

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
