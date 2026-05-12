import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  console.log("POST /api/jobs/[id]/invite - inviting candidate for job:", id);
  const body = await request.json();
  return NextResponse.json({ invitation: body });
}
