
export function normalizeCompanyEvent(record) {
  if (!record || typeof record !== "object") {
    throw new Error("Invalid Companies House stream event");
  }

  const data =
    record.data && typeof record.data === "object"
      ? record.data
      : {};

  const event =
    record.event && typeof record.event === "object"
      ? record.event
      : {};

  return {
    resource: {
      kind: record.resource_kind || null,
      id: record.resource_id || null,
      uri: record.resource_uri || null
    },

    event: {
      type: event.type || null,
      timepoint: event.timepoint ?? null,
      publishedAt: event.published_at || null,
      fieldsChanged: event.fields_changed || []
    },

    company: {
      companyNumber:
        data.company_number || record.resource_id || null,

      companyName: data.company_name || null,

      companyStatus: data.company_status || null,

      incorporationDate: data.date_of_creation || null,

      companyType: data.type || null,

      jurisdiction: data.jurisdiction || null,

      registeredOfficeAddress:
        data.registered_office_address || null,

      sicCodes: Array.isArray(data.sic_codes)
        ? data.sic_codes
        : [],

      accounts: data.accounts || null,

      confirmationStatement:
        data.confirmation_statement || null,

      links: data.links || {}
    },

    // Preserve the complete original Companies House data.
    data
  };
}
