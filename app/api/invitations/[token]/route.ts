import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  console.log("GET /api/invitations/[token] - looking up token:", token);

  return NextResponse.json({ valid: false, error: "Not implemented" });
}
