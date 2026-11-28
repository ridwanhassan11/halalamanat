import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  readBiodatasFromDisk,
  readRequestsFromDisk,
  writeRequestsToDisk,
} from "@/lib/serverStore";
import { InterestRequest } from "@/types/biodata";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ requests: [] });
  }
  const requests = readRequestsFromDisk();
  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "প্রস্তাব পাঠাতে অনুগ্রহ করে সাইন ইন করুন।" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Omit<
      InterestRequest,
      "id" | "createdAt" | "senderUserId" | "status"
    >;
    const requests = readRequestsFromDisk();
    const newReq: InterestRequest = {
      ...body,
      id: `req-${Date.now()}`,
      senderUserId: user.id,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    const updated = [newReq, ...requests];
    writeRequestsToDisk(updated);

    const biodatas = readBiodatasFromDisk();
    const target = biodatas.find((b) => b.id === body.biodataId);

    return NextResponse.json(
      {
        request: newReq,
        contact: target
          ? {
              guardianName: target.guardianName,
              guardianRelation: target.guardianRelation,
              guardianPhone: target.guardianPhone,
              guardianEmail: target.guardianEmail,
            }
          : null,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to create request", details: String(err) },
      { status: 400 }
    );
  }
}
