import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  console.log("GET /api/submissions/[id] - fetching submission:", id);
  return NextResponse.json({ submission: null });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  console.log("PATCH /api/submissions/[id] - updating submission:", id);
  const body = await request.json();
  return NextResponse.json({ submission: body });
}
