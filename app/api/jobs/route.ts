import { NextResponse } from "next/server";

export async function GET() {
  console.log("GET /api/jobs - listing jobs");
  return NextResponse.json({ jobs: [] });
}

export async function POST(request: Request) {
  console.log("POST /api/jobs - creating job");
  const body = await request.json();
  return NextResponse.json({ job: body });
}
