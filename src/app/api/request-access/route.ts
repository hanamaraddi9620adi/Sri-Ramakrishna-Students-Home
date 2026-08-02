import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

/**
 * Public "request a members' login" form. Same shape as the enquiry
 * API: validate, honeypot, insert; RLS lets the public insert a
 * pending request and nothing else.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot — bots fill every field, humans never see this one.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const full_name = typeof body.full_name === "string" ? body.full_name.trim().slice(0, 200) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 200) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  const relationRaw = typeof body.relation === "string" ? body.relation : "";
  const relation = ["resident", "alumnus", "committee", "other"].includes(relationRaw)
    ? relationRaw
    : "";

  if (!full_name || !email || !relation) {
    return NextResponse.json(
      { error: "Please give your name, email and your connection to the Home." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  }
  if (!message) {
    return NextResponse.json(
      { error: "Tell us briefly how you are connected to the Home — it helps the Steward recognise you." },
      { status: 400 }
    );
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "The form is not connected yet. Please reach the office instead." },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("access_requests").insert({
    full_name,
    email,
    phone: phone || null,
    relation,
    message,
  });
  if (error) {
    console.error("access request insert failed:", error.message);
    return NextResponse.json(
      { error: "Your request could not be saved. Please try again, or contact the office." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
