import { NextResponse } from "next/server";
import {
  getSessionUser,
  isSecureRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import {
  readBiodatasFromDisk,
  readUsersFromDisk,
  writeUsersToDisk,
} from "@/lib/serverStore";
import { PublicUser } from "@/types/biodata";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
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

  const isFreeForViewer =
    Boolean(sessionUser.isAdmin) ||
    found.ownerUserId === sessionUser.id ||
    currentUnlocked.includes(found.id);

  if (!isFreeForViewer && currentCredits < 1) {
    return NextResponse.json(
      {
        error: "NO_CREDITS",
        message:
          "অভিভাবকের যোগাযোগ নম্বর দেখতে আপনার অ্যাকাউন্টে কমপক্ষে ১টি ক্রেডিট (প্যাকেজ) থাকতে হবে।",
      },
      { status: 402 }
    );
  }

  let updatedCredits = currentCredits;
  let updatedUnlocked = currentUnlocked;

  if (!isFreeForViewer) {
    updatedCredits = Math.max(0, currentCredits - 1);
    updatedUnlocked = [...currentUnlocked, found.id];
    if (userIdx !== -1) {
      users[userIdx] = {
        ...users[userIdx],
        credits: updatedCredits,
        unlockedBiodataIds: updatedUnlocked,
      };
      writeUsersToDisk(users);
    }
  }

  const updatedUser: PublicUser = {
    ...sessionUser,
    credits: sessionUser.isAdmin ? 999 : updatedCredits,
    unlockedBiodataIds: updatedUnlocked,
  };

  const res = NextResponse.json({
    contact: {
      guardianName: found.guardianName,
      guardianRelation: found.guardianRelation,
      guardianPhone: found.guardianPhone,
      guardianEmail: found.guardianEmail,
    },
    credits: updatedUser.credits,
    unlockedBiodataIds: updatedUnlocked,
  });

  if (!isFreeForViewer) {
    const newToken = signSessionToken(updatedUser);
    res.cookies.set(SESSION_COOKIE_NAME, newToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return res;
}
