import { NextResponse } from "next/server";
import { readBiodatasFromDisk, writeBiodatasToDisk } from "@/lib/serverStore";
import { Biodata } from "@/types/biodata";

export async function GET() {
  const biodatas = readBiodatasFromDisk();
  return NextResponse.json({ biodatas });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Biodata>;
    const biodatas = readBiodatasFromDisk();

    const nextNum = 1001 + biodatas.length;
    const now = new Date().toISOString();
    const id = body.id || `np-${nextNum}-${Date.now().toString().slice(-4)}`;
    const biodataNumber = body.biodataNumber || `NP-${nextNum}`;

    const newBiodata: Biodata = {
      ...(body as Biodata),
      id,
      biodataNumber,
      createdAt: now,
      updatedAt: now,
      verified: false,
    };

    const updated = [newBiodata, ...biodatas];
    writeBiodatasToDisk(updated);
    return NextResponse.json({ biodata: newBiodata }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to save biodata", details: String(err) },
      { status: 400 }
    );
  }
}
