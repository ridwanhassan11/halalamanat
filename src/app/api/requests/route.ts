import { NextResponse } from "next/server";
import {
  getSessionUser,
  isSecureRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import {
  readBiodatasFromDisk,
  readRequestsFromDisk,
  readUsersFromDisk,
  writeRequestsToDisk,
  writeUsersToDisk,
} from "@/lib/serverStore";
import { InterestRequest, PublicUser } from "@/types/biodata";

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
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "প্রস্তাব পাঠাতে অনুগ্রহ করে সাইন ইন করুন।" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Omit<
      InterestRequest,
      "id" | "createdAt" | "senderUserId" | "status"
    >;

    const biodatas = readBiodatasFromDisk();
    const target = biodatas.find((b) => b.id === body.biodataId);

    const users = readUsersFromDisk();
    const userIdx = users.findIndex((u) => u.id === sessionUser.id);
    const currentCredits =
      userIdx !== -1
        ? users[userIdx].credits ?? 0
        : sessionUser.credits ?? 0;
    const currentUnlocked =
      userIdx !== -1
        ? users[userIdx].unlockedBiodataIds ?? []
        : sessionUser.unlockedBiodataIds ?? [];

    const isFree =
      Boolean(sessionUser.isAdmin) ||
      (target && target.ownerUserId === sessionUser.id) ||
      currentUnlocked.includes(body.biodataId);

    if (!isFree && currentCredits < 1) {
      return NextResponse.json(
        {
          error: "NO_CREDITS",
          message:
            "প্রস্তাব পাঠাতে ও যোগাযোগ নম্বর দেখতে অনুগ্রহ করে একটি প্যাকেজ কিনুন।",
        },
        { status: 402 }
      );
    }

    let updatedCredits = currentCredits;
    let updatedUnlocked = currentUnlocked;

    if (!isFree) {
      updatedCredits = Math.max(0, currentCredits - 1);
      updatedUnlocked = [...currentUnlocked, body.biodataId];
      if (userIdx !== -1) {
        users[userIdx] = {
          ...users[userIdx],
          credits: updatedCredits,
          unlockedBiodataIds: updatedUnlocked,
        };
        writeUsersToDisk(users);
      }
    }

    const requests = readRequestsFromDisk();
    const newReq: InterestRequest = {
      ...body,
      id: `req-${Date.now()}`,
      senderUserId: sessionUser.id,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    writeRequestsToDisk([newReq, ...requests]);

    const updatedUser: PublicUser = {
      ...sessionUser,
      credits: sessionUser.isAdmin ? 999 : updatedCredits,
      unlockedBiodataIds: updatedUnlocked,
    };

    const res = NextResponse.json(
      {
        request: newReq,
        credits: updatedUser.credits,
        unlockedBiodataIds: updatedUnlocked,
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

    if (!isFree) {
      const token = signSessionToken(updatedUser);
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isSecureRequest(req),
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return res;
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to create request", details: String(err) },
      { status: 400 }
    );
  }
}
