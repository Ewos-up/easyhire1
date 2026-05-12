export async function submitToAirtable(fields: {
  Name: string;
  Email: string;
  Company: string;
  Subject: string;
  Message: string;
}) {
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableName = "tblFzvcXKcHpmRGZy";
  const apiKey = process.env.AIRTABLE_API_KEY;

  const hasPlaceholder =
    baseId?.startsWith("your-") || apiKey?.startsWith("your-");

  if (!baseId || !apiKey || hasPlaceholder) {
    console.warn("Airtable not configured — skipping write");
    return { success: false, skipped: true };
  }

  const res = await fetch(
    `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        records: [
          {
            fields,
          },
        ],
      }),
    }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Airtable error ${res.status}: ${body}`);
  }

  return { success: true };
}
