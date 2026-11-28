import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readBiodatasFromDisk } from "@/lib/serverStore";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "অভিভাবকের যোগাযোগ নম্বর দেখতে অনুগ্রহ করে সাইন ইন করুন।" },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const biodatas = readBiodatasFromDisk();
  const found = biodatas.find((b) => b.id === id || b.biodataNumber === id);
  if (!found) {
    return NextResponse.json({ error: "Biodata not found" }, { status: 404 });
  }

  return NextResponse.json({
    contact: {
      guardianName: found.guardianName,
      guardianRelation: found.guardianRelation,
      guardianPhone: found.guardianPhone,
      guardianEmail: found.guardianEmail,
    },
  });
}
