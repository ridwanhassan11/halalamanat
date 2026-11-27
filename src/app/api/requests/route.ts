import { NextResponse } from "next/server";
import { readRequestsFromDisk, writeRequestsToDisk } from "@/lib/serverStore";
import { InterestRequest } from "@/types/biodata";

export async function GET() {
  const requests = readRequestsFromDisk();
  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Omit<InterestRequest, "id" | "createdAt">;
    const requests = readRequestsFromDisk();
    const newReq: InterestRequest = {
      ...body,
      id: `req-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newReq, ...requests];
    writeRequestsToDisk(updated);
    return NextResponse.json({ request: newReq }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to create request", details: String(err) },
      { status: 400 }
    );
  }
}
