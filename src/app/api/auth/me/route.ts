import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readUsersFromDisk } from "@/lib/serverStore";

export async function GET() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ user: null });
  }
  if (sessionUser.isAdmin) {
    return NextResponse.json({
      user: { ...sessionUser, credits: 999, unlockedBiodataIds: [] },
    });
  }
  const users = readUsersFromDisk();
  const stored = users.find((u) => u.id === sessionUser.id);
  return NextResponse.json({
    user: {
      ...sessionUser,
      credits: stored?.credits ?? sessionUser.credits ?? 0,
      unlockedBiodataIds:
        stored?.unlockedBiodataIds ?? sessionUser.unlockedBiodataIds ?? [],
    },
  });
}
