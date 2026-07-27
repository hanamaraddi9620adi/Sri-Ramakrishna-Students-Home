import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

const required = [
  "full_name",
  "phone",
  "address",
  "course_type",
  "course_name",
  "college_name",
  "year_of_study",
  "previous_marks",
  "family_income",
  "guardian_name",
  "reason",
] as const;

const MAX = 2000;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field. Bots do.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true }); // silently drop
  }

  const record: Record<string, string> = {};
  for (const key of required) {
    const value = typeof body[key] === "string" ? (body[key] as string).trim() : "";
    if (!value) {
      return NextResponse.json(
        { error: `Please fill the "${key.replace(/_/g, " ")}" field.` },
        { status: 400 }
      );
    }
    record[key] = value.slice(0, MAX);
  }

  // Optional fields
  for (const key of ["email", "date_of_birth", "guardian_occupation"] as const) {
    const value = typeof body[key] === "string" ? (body[key] as string).trim() : "";
    if (value) record[key] = value.slice(0, MAX);
  }

  if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
    return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  }
  if (!/^[0-9+\-\s()]{7,20}$/.test(record.phone)) {
    return NextResponse.json({ error: "That phone number does not look right." }, { status: 400 });
  }
  if (record.date_of_birth && !/^\d{4}-\d{2}-\d{2}$/.test(record.date_of_birth)) {
    delete record.date_of_birth;
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Online applications are not open yet. Please contact the Home's office directly." },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("admission_applications").insert(record);
  if (error) {
    console.error("admission insert failed:", error.message);
    return NextResponse.json(
      { error: "Your application could not be saved. Please try again, or contact the office." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
