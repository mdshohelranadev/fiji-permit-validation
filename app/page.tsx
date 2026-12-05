"use client";

import { useState } from "react";
import Link from "next/link";

type FoundResult = {
  found: true;
  applicantName: string;
  permitNo: string;
  permitType: string;
  passportNo: string;
  validityStart: string;
  validityEnd: string;
  status: string;
};

type VerifyState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "notfound" }
  | { kind: "found"; data: FoundResult }
  | { kind: "error"; message: string };

function Crest() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-[72px] w-[72px] shrink-0 sm:h-[88px] sm:w-[88px]"
      role="img"
      aria-label="Fiji Immigration crest"
    >
      <circle cx="60" cy="60" r="57" fill="#fff" stroke="#0a1c48" strokeWidth="2" />
      <circle cx="60" cy="60" r="48" fill="none" stroke="#0a1c48" strokeWidth="1.5" />
      <text x="60" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0a1c48">
        FIJI
      </text>
      <text x="60" y="100" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0a1c48">
        IMMIGRATION
      </text>
      <path d="M42 38 L78 38 L78 62 L60 82 L42 62 Z" fill="#e8b4b8" stroke="#7a1f2b" strokeWidth="1.5" />
      <path d="M60 44 L60 72 M48 52 L72 52" stroke="#1d5c2e" strokeWidth="2" />
      <circle cx="52" cy="44" r="2" fill="#c8102e" />
      <circle cx="68" cy="44" r="2" fill="#c8102e" />
    </svg>
  );
}

export default function HomePage() {
  const [passport, setPassport] = useState("");
  const [permitNo, setPermitNo] = useState("");
  const [passportError, setPassportError] = useState(false);
  const [permitError, setPermitError] = useState(false);
  const [state, setState] = useState<VerifyState>({ kind: "idle" });

  async function handleVerify() {
    const pEmpty = passport.trim() === "";
    const aEmpty = permitNo.trim() === "";
    setPassportError(pEmpty);
    setPermitError(aEmpty);
    if (pEmpty || aEmpty) {
      setState({ kind: "idle" });
      return;
    }
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passportNo: passport, permitNo }),
      });
      if (res.status === 429) {
        setState({ kind: "error", message: "Too many attempts. Please try again in a minute." });
        return;
      }
      const data = await res.json();
      if (data.found) {
        setState({ kind: "found", data: data as FoundResult });
      } else {
        setState({ kind: "notfound" });
      }
    } catch {
      setState({ kind: "error", message: "Could not reach the server. Please try again." });
    }
  }

  const found = state.kind === "found" ? state.data : null;

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-white/90">
        <div className="mx-auto flex max-w-3xl items-center justify-center gap-3 px-4 py-5 sm:gap-4 sm:py-6">
          <Crest />
          <span className="h-12 w-px bg-slate-800 sm:h-14" aria-hidden="true" />
          <h1 className="text-[19px] font-bold leading-tight text-[#0a1c48] sm:text-[26px]">
            Ministry of Immigration - Fiji
          </h1>
        </div>
      </header>

      {/* Navy banner */}
      <section className="navy-bg px-4 py-8 text-center text-white sm:py-10">
        <h2 className="mx-auto max-w-2xl text-[26px] font-bold leading-snug sm:text-[34px]">
          Permit / Exemption / PIUplift Validation
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-white/85 sm:text-[16px]">
          Please provide your Passport Number and Permit/Exemption/Application
          No to verify.
        </p>
      </section>

      <div className="mx-auto max-w-3xl px-4 pb-16">
        {/* Form card */}
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white px-5 py-7 shadow-sm sm:px-8 sm:py-9">
          <label className="block text-[17px] font-semibold text-slate-900">
            Passport No <span className="text-red-600">*</span>
          </label>
          <div className="relative mt-3">
            <input
              value={passport}
              onChange={(e) => {
                setPassport(e.target.value);
                setPassportError(false);
                if (state.kind !== "idle") setState({ kind: "idle" });
              }}
              className={`w-full rounded-2xl bg-[#f1f3f5] px-5 py-4 pr-12 text-[16px] text-slate-900 outline-none ${
                passportError ? "border border-red-400" : "border border-transparent"
              }`}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              aria-label="Clear passport number"
              onClick={() => setPassport("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-slate-900"
            >
              ×
            </button>
          </div>
          {passportError && (
            <p className="mt-2 flex items-center justify-end gap-1 text-[15px] text-red-600">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-red-600 text-xs">!</span>
              Mandatory
            </p>
          )}

          <label className="mt-7 block text-[17px] font-semibold text-slate-900">
            Permit / Exemption / Application No <span className="text-red-600">*</span>
          </label>
          <div className="relative mt-3">
            <input
              value={permitNo}
              onChange={(e) => {
                setPermitNo(e.target.value);
                setPermitError(false);
                if (state.kind !== "idle") setState({ kind: "idle" });
              }}
              className={`w-full rounded-2xl bg-[#f1f3f5] px-5 py-4 pr-12 text-[16px] text-slate-900 outline-none ${
                permitError ? "border border-red-400" : "border border-transparent"
              }`}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              aria-label="Clear permit number"
              onClick={() => setPermitNo("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-slate-900"
            >
              ×
            </button>
          </div>
          {permitError && (
            <p className="mt-2 flex items-center justify-end gap-1 text-[15px] text-red-600">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-red-600 text-xs">!</span>
              Mandatory
            </p>
          )}

          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={handleVerify}
              disabled={state.kind === "loading"}
              className="navy-bg rounded-full px-16 py-4 text-[19px] font-bold text-white shadow-lg shadow-slate-400/40 transition hover:opacity-95 disabled:opacity-70 sm:px-20"
            >
              {state.kind === "loading" ? "Verifying..." : "Verify"}
            </button>
          </div>
          {state.kind === "error" && (
            <p className="mt-4 text-center text-[15px] text-red-600">{state.message}</p>
          )}
        </section>

        {/* Primary Applicant Details */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="navy-bg px-5 py-5 sm:px-7">
            <h3 className="text-[21px] font-bold text-white sm:text-[24px]">
              Primary Applicant Details
            </h3>
          </div>

          <div className="px-5 py-6 sm:px-7">
            {state.kind === "notfound" ? (
              <div className="flex items-start gap-4 rounded-2xl border border-red-200 bg-[#fdecec] px-5 py-6">
                <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 text-lg font-bold text-white">
                  !
                </span>
                <p className="text-[17px] font-semibold leading-relaxed text-red-600">
                  No record found. Please enter valid Permit/Exemption/Application
                  Number and Passport Number.
                </p>
              </div>
            ) : (
              <>
                {found && (
                  <div className="mb-5 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-[16px] font-semibold text-green-700">
                    ✓ Valid — record found.
                  </div>
                )}
                <div className="flex items-center justify-between rounded-full border border-slate-300 px-5 py-4 sm:px-6">
                  <span className="text-[13px] font-bold tracking-wider text-slate-500">
                    STATUS
                  </span>
                  <span
                    className={`text-[15px] font-bold ${
                      found ? "text-green-600" : "text-slate-800"
                    }`}
                  >
                    {found ? found.status : "--"}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-full border border-slate-300 px-5 py-4 sm:px-6">
                  <span className="text-[13px] font-bold tracking-wider text-slate-500">
                    VALIDITY DATE
                  </span>
                  <span className="text-[15px] font-bold text-slate-800">
                    {found ? found.validityEnd.toUpperCase() : "--"}
                  </span>
                </div>

                <dl className="mt-6">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200 py-4">
                    <dt className="text-[16px] text-slate-500">Applicant Name :</dt>
                    <dd className="text-[16px] font-bold text-slate-900">
                      {found ? found.applicantName : "--"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200 py-4">
                    <dt className="text-[16px] text-slate-500">
                      Permit No / Permit Type :
                    </dt>
                    <dd className="text-right text-[16px] font-bold text-slate-900">
                      {found ? `${found.permitNo} / ${found.permitType}` : "-- / --"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-4">
                    <dt className="text-[16px] text-slate-500">Passport No :</dt>
                    <dd className="text-[16px] font-bold text-slate-900">
                      {found ? found.passportNo : "--"}
                    </dd>
                  </div>
                </dl>
              </>
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-[13px] text-slate-500">
          <Link href="/admin/login" className="underline underline-offset-2">
            Admin Login
          </Link>
        </p>
      </div>
    </main>
  );
}
