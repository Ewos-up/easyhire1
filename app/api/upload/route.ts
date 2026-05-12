import { NextResponse } from "next/server";

export async function POST(request: Request) {
  console.log("POST /api/upload - uploading video");
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  return NextResponse.json({ url: null, error: "Not implemented" });
}
