import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  readBiodatasFromDisk,
  sanitizeBiodataForPublic,
  writeBiodatasToDisk,
} from "@/lib/serverStore";
import { Biodata } from "@/types/biodata";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getSessionUser();
  const biodatas = readBiodatasFromDisk();
  const found = biodatas.find((b) => b.id === id || b.biodataNumber === id);
  if (!found) {
    return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
  }

  const status = found.approvalStatus || "pending";
  const canView =
    status === "approved" ||
    Boolean(user?.isAdmin) ||
    Boolean(user && found.ownerUserId === user.id);

  if (!canView) {
    return NextResponse.json(
      { error: "এই বায়োডাটাটি এখনো অ্যাডমিনের অনুমোদনের অপেক্ষায় আছে।" },
      { status: 403 }
    );
  }

  return NextResponse.json({
    biodata: sanitizeBiodataForPublic(found, Boolean(user)),
  });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    const { id } = await context.params;
    const body = (await req.json()) as Partial<Biodata>;
    const biodatas = readBiodatasFromDisk();
    const index = biodatas.findIndex((b) => b.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
    }

    const existing = biodatas[index];
    const updatedItem: Biodata = {
      ...existing,
      ...body,
      id: existing.id,
      biodataNumber: existing.biodataNumber,
      ownerUserId: existing.ownerUserId || user?.id,
      // Non-admin edits require re-approval before going live again
      approvalStatus: user?.isAdmin
        ? body.approvalStatus || existing.approvalStatus || "pending"
        : "pending",
      verified: user?.isAdmin ? Boolean(body.verified ?? existing.verified) : false,
      updatedAt: new Date().toISOString(),
    };
    biodatas[index] = updatedItem;
    writeBiodatasToDisk(biodatas);
    return NextResponse.json({ biodata: updatedItem });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to update biodata", details: String(err) },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  const { id } = await context.params;
  const biodatas = readBiodatasFromDisk();
  const target = biodatas.find((b) => b.id === id);
  if (!target) {
    return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
  }

  if (target.ownerUserId && user && !user.isAdmin && target.ownerUserId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const filtered = biodatas.filter((b) => b.id !== id);
  writeBiodatasToDisk(filtered);
  return NextResponse.json({ deleted: true });
}
