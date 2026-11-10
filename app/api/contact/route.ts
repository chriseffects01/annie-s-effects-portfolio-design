import { NextResponse } from "next/server";
import { processContactSubmission } from "@/features/contact/server/contact-message-service";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INVALID_JSON",
          message: "Please submit a valid message.",
        },
      },
      { status: 400 },
    );
  }

  const result = await processContactSubmission(payload);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: { code: result.code, message: result.message } },
      { status: result.status },
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
