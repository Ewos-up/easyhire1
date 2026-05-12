import { NextResponse } from "next/server";

export async function GET() {
  console.log("GET /api/submissions - listing submissions");
  return NextResponse.json({ submissions: [] });
}

export async function POST(request: Request) {
  console.log("POST /api/submissions - creating submission");
  const body = await request.json();
  return NextResponse.json({ submission: body });
}
