import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional(),
});

const attempts = new Map<string, { count: number; reset: number }>();

export async function POST(request: Request) {
  const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  if (attempts.size > 10000) {
    for (const [ip, limit] of attempts) if (limit.reset <= now) attempts.delete(ip);
  }
  const bucket = attempts.get(key);
  if (bucket && bucket.reset > now && bucket.count >= 5) {
    return NextResponse.json({ error: "Too many messages. Please email me directly." }, { status: 429 });
  }
  attempts.set(key, bucket && bucket.reset > now ? { count: bucket.count + 1, reset: bucket.reset } : { count: 1, reset: now + 60 * 60 * 1000 });

  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: "Please submit a valid message." }, { status: 400 }); }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Please check the name, email, subject, and message fields." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ success: true });
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL || !process.env.CONTACT_FROM_EMAIL) {
    return NextResponse.json({ configured: false, error: "Email delivery is not configured. Please use the direct email link instead." }, { status: 503 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const safe = (value: string) => value.replace(/[<>]/g, "").replace(/[\u0000-\u001f\u007f]/g, " ");
  const { name, email, subject, message } = parsed.data;
  try {
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL,
      to: process.env.CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `[Portfolio] ${safe(subject)}`,
      text: `From: ${safe(name)} <${safe(email)}>\n\n${safe(message)}`,
    });
    if (error) return NextResponse.json({ error: "The message could not be sent. Please email me directly." }, { status: 502 });
  } catch {
    return NextResponse.json({ error: "The message could not be sent. Please email me directly." }, { status: 502 });
  }
  return NextResponse.json({ success: true });
}
