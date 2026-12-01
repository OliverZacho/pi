import { NextResponse } from "next/server";
import { SUPPORT_FROM } from "@/lib/docs/support";
import { requireAdminSession } from "@/lib/require-admin-api";
import { getResend } from "@/lib/resend";

const MAX_MESSAGE_LENGTH = 10000;
const MAX_SUBJECT_LENGTH = 300;
const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readString(body: unknown, key: string): string {
  const value = (body as Record<string, unknown> | null)?.[key];
  return typeof value === "string" ? value.trim() : "";
}

/**
 * POST `/api/admin/support/compose` — sends a new email (not a reply) from the
 * support sender to one recipient via Resend. Nothing is stored; replies land
 * back in the support inbox like any other inbound mail.
 */
export async function POST(request: Request) {
  const session = await requireAdminSession();
  if ("response" in session) {
    return session.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const to = readString(body, "to");
  const subject = readString(body, "subject");
  const message = readString(body, "message");

  if (!EMAIL_PATTERN.test(to)) {
    return NextResponse.json({ error: "Enter a valid recipient address." }, { status: 400 });
  }
  if (!subject) {
    return NextResponse.json({ error: "Subject is required." }, { status: 400 });
  }
  if (subject.length > MAX_SUBJECT_LENGTH) {
    return NextResponse.json({ error: "Subject is too long." }, { status: 400 });
  }
  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Message is too long." }, { status: 400 });
  }

  try {
    const { data, error } = await getResend().emails.send({
      from: SUPPORT_FROM,
      to,
      subject,
      text: message,
      html: `<p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>`
    });
    if (error || !data) {
      console.error("Resend failed to send support email", error);
      return NextResponse.json(
        { error: "We couldn't send the email right now. Please try again." },
        { status: 502 }
      );
    }
    return NextResponse.json({ id: data.id });
  } catch (err) {
    console.error("Support compose send failed", err);
    return NextResponse.json(
      { error: "We couldn't send the email right now. Please try again." },
      { status: 500 }
    );
  }
}
