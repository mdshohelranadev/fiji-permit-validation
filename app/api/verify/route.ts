import { NextRequest, NextResponse } from "next/server";
import { prisma, normalizeId } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`verify:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a minute." },
      { status: 429 }
    );
  }

  let body: { passportNo?: string; permitNo?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const passportNo = normalizeId(String(body.passportNo ?? ""));
  const permitNo = normalizeId(String(body.permitNo ?? ""));
  if (!passportNo || !permitNo) {
    return NextResponse.json({ error: "Both fields are required." }, { status: 400 });
  }

  // Server-side lookup only. Permit details are returned ONLY on an exact
  // match of both numbers — nothing is ever sent to the client otherwise.
  const permit = await prisma.permit.findUnique({
    where: { passportNo_permitNo: { passportNo, permitNo } },
  });

  await prisma.verificationAttempt.create({
    data: { passportNo, permitNo, found: !!permit, ip },
  });

  if (!permit) {
    return NextResponse.json({ found: false });
  }

  return NextResponse.json({
    found: true,
    applicantName: permit.applicantName,
    permitNo: permit.permitNo,
    permitType: permit.permitType,
    passportNo: permit.passportNo,
    validityStart: permit.validityStart,
    validityEnd: permit.validityEnd,
    status: permit.status,
  });
}
