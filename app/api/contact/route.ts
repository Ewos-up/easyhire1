import { NextResponse } from "next/server";
import { submitToAirtable } from "@/lib/airtable";

export async function POST(request: Request) {
  console.log("POST /api/contact — form submission received");

  const body = await request.json();
  const { name, email, company, subject, message } = body;

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Name, email, and message are required." },
      { status: 400 }
    );
  }

  let result;
  try {
    result = await submitToAirtable({
      Name: name,
      Email: email,
      Company: company || "",
      Subject: subject || "General inquiry",
      Message: message,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("POST /api/contact — error:", message);
    return NextResponse.json(
      { error: "Failed to save message.", detail: message },
      { status: 500 }
    );
  }

  if (result.success) {
    console.log("POST /api/contact — saved to Airtable");
    return NextResponse.json({ success: true });
  }

  if (result.skipped) {
    console.log("POST /api/contact — Airtable not configured, skipping");
    return NextResponse.json({ success: true, skipped: true });
  }

  return NextResponse.json(
    { error: "Failed to save message." },
    { status: 500 }
  );
}
