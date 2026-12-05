import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Seed ONLY the approved sample record. No real permit data is used here.
  await prisma.permit.upsert({
    where: {
      passportNo_permitNo: {
        passportNo: "EK0743829",
        permitNo: "PWDS2604173",
      },
    },
    update: {},
    create: {
      applicantName: "MD ARIFUL ISLAM",
      nationality: "Bangladesh",
      dob: null,
      passportNo: "EK0743829",
      permitNo: "PWDS2604173",
      permitType: "Work Permit",
      validityStart: "02 Mar 2026",
      validityEnd: "31 Dec 2028",
      referenceNo: null,
      employer: null,
      occupation: null,
      status: "VALID",
    },
  });
  console.log("Seeded sample permit: EK0743829 / PWDS2604173");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
