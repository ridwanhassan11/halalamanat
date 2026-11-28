import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readBiodatasFromDisk, writeBiodatasToDisk } from "@/lib/serverStore";
import { ApprovalStatus } from "@/types/biodata";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || !user.isAdmin) {
    return NextResponse.json(
      { error: "শুধুমাত্র অ্যাডমিন এই অনুমোদন দিতে পারবেন।" },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      approvalStatus?: ApprovalStatus;
      rejectionReason?: string;
    };

    if (
      body.approvalStatus !== "approved" &&
      body.approvalStatus !== "rejected" &&
      body.approvalStatus !== "pending"
    ) {
      return NextResponse.json(
        { error: "Invalid approvalStatus" },
        { status: 400 }
      );
    }

    const biodatas = readBiodatasFromDisk();
    const index = biodatas.findIndex((b) => b.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
    }

    const updated = {
      ...biodatas[index],
      approvalStatus: body.approvalStatus,
      verified: body.approvalStatus === "approved",
      rejectionReason:
        body.approvalStatus === "rejected"
          ? (body.rejectionReason || "").trim()
          : undefined,
      updatedAt: new Date().toISOString(),
    };

    biodatas[index] = updated;
    writeBiodatasToDisk(biodatas);
    return NextResponse.json({ biodata: updated });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to update approval status", details: String(err) },
      { status: 400 }
    );
  }
}
