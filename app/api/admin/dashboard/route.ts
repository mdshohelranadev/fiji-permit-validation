import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";

export async function GET() {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const [totalPermits, validPermits, totalAttempts, foundAttempts, recent] =
    await Promise.all([
      prisma.permit.count(),
      prisma.permit.count({ where: { status: "VALID" } }),
      prisma.verificationAttempt.count(),
      prisma.verificationAttempt.count({ where: { found: true } }),
      prisma.verificationAttempt.findMany({
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);
  return NextResponse.json({
    stats: {
      totalPermits,
      validPermits,
      totalAttempts,
      foundAttempts,
      notFoundAttempts: totalAttempts - foundAttempts,
    },
    recent,
  });
}
