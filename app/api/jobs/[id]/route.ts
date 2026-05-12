import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  console.log("GET /api/jobs/[id] - fetching job:", id);
  return NextResponse.json({ job: null });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  console.log("PATCH /api/jobs/[id] - updating job:", id);
  const body = await request.json();
  return NextResponse.json({ job: body });
}
