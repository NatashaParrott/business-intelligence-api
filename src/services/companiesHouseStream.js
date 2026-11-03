
const STREAM_BASE_URL = "https://stream.companieshouse.gov.uk";

export async function connectToCompanyStream({
  timepoint,
  signal
} = {}) {
  const streamKey = process.env.CH_STREAM_KEY;

  if (!streamKey) {
    throw new Error("CH_STREAM_KEY environment variable is missing");
  }

  const params = new URLSearchParams();

  if (timepoint !== undefined && timepoint !== null) {
    if (!/^\d+$/.test(String(timepoint))) {
      throw new Error("Invalid timepoint");
    }

    params.set("timepoint", String(timepoint));
  }

  const query = params.toString();
  const url = `${STREAM_BASE_URL}/companies${query ? `?${query}` : ""}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${streamKey}:`).toString("base64")}`,
      Accept: "application/json"
    },
    signal
  });

  if (!response.ok) {
    const errorBody = await response.text();

    throw new Error(
      `Companies House stream returned ${response.status}: ${errorBody}`
    );
  }

  return response;
}
