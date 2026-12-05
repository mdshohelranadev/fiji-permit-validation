import { NextRequest, NextResponse } from "next/server";
import { prisma, normalizeId } from "@/lib/prisma";
import { getAdminFromCookie } from "@/lib/auth";

function required(body: Record<string, unknown>, key: string): string {
  return String(body[key] ?? "").trim();
}

export async function GET(req: NextRequest) {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const permits = await prisma.permit.findMany({
    where: q
      ? {
          OR: [
            { applicantName: { contains: q } },
            { passportNo: { contains: q.toUpperCase() } },
            { permitNo: { contains: q.toUpperCase() } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ permits });
}

export async function POST(req: NextRequest) {
  const admin = await getAdminFromCookie();
  if (!admin) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const applicantName = required(body, "applicantName");
  const passportNo = normalizeId(required(body, "passportNo"));
  const permitNo = normalizeId(required(body, "permitNo"));
  const permitType = required(body, "permitType");
  const validityStart = required(body, "validityStart");
  const validityEnd = required(body, "validityEnd");
  if (!applicantName || !passportNo || !permitNo || !permitType || !validityStart || !validityEnd) {
    return NextResponse.json(
      { error: "Applicant name, passport, permit, permit type and validity dates are required." },
      { status: 400 }
    );
  }
  const existing = await prisma.permit.findUnique({
    where: { passportNo_permitNo: { passportNo, permitNo } },
  });
  if (existing) {
    return NextResponse.json(
      { error: "A permit with this passport + permit number already exists." },
      { status: 409 }
    );
  }
  const permit = await prisma.permit.create({
    data: {
      applicantName,
      nationality: required(body, "nationality") || null,
      dob: required(body, "dob") || null,
      passportNo,
      permitNo,
      permitType,
      validityStart,
      validityEnd,
      referenceNo: required(body, "referenceNo") || null,
      employer: required(body, "employer") || null,
      occupation: required(body, "occupation") || null,
      status: required(body, "status") || "VALID",
    },
  });
  return NextResponse.json({ permit }, { status: 201 });
}
