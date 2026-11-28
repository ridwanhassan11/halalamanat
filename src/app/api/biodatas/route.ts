import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  readBiodatasFromDisk,
  sanitizeBiodataForPublic,
  writeBiodatasToDisk,
} from "@/lib/serverStore";
import { Biodata } from "@/types/biodata";

export async function GET(req: Request) {
  const user = await getSessionUser();
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  const all = readBiodatasFromDisk();
  const visible = all.filter((b) => {
    const status = b.approvalStatus || "pending";
    if (user?.isAdmin && scope === "admin") return true;
    if (user && scope === "mine") return b.ownerUserId === user.id;
    if (status === "approved") return true;
    if (user && b.ownerUserId === user.id) return true;
    return false;
  });

  const biodatas = visible.map((b) =>
    sanitizeBiodataForPublic(b, Boolean(user))
  );
  return NextResponse.json({ biodatas });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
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
      ownerUserId: user?.id || body.ownerUserId,
      approvalStatus: "pending",
      rejectionReason: undefined,
      verified: false,
      createdAt: now,
      updatedAt: now,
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
