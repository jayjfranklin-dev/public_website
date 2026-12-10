import { NextResponse } from "next/server";

/**
 * Receives the contact form.
 *
 * For now each message is written to the server log (on Amplify: CloudWatch
 * Logs for the app). Email delivery through Amazon SES is the planned next step.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Bots fill the hidden "company" field; pretend success and drop it.
  if (body.company) return NextResponse.json({ ok: true });

  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const message = String(body.message ?? "").trim().slice(0, 5000);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    return NextResponse.json({ ok: false, error: "Please fill in every field." }, { status: 400 });
  }

  console.log("[contact]", JSON.stringify({ at: new Date().toISOString(), name, email, message }));
  return NextResponse.json({ ok: true });
}
