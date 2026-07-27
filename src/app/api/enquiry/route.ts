import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 200) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 3000) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";

  if (!name || !message) {
    return NextResponse.json(
      { error: "Please tell us your name and your message." },
      { status: 400 }
    );
  }
  if (!email && !phone) {
    return NextResponse.json(
      { error: "Please give an email or a phone number so we can reply." },
      { status: 400 }
    );
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "The enquiry form is not connected yet. Please reach the office by phone or email." },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("enquiries").insert({
    name,
    message,
    email: email || null,
    phone: phone || null,
  });
  if (error) {
    console.error("enquiry insert failed:", error.message);
    return NextResponse.json(
      { error: "Your message could not be saved. Please try again, or call the office." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
