import { NextResponse } from "next/server";
import { saveAdminQuote } from "@/lib/admin-quote";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const [{ id }, body] = await Promise.all([params, request.json().catch((): unknown => null)]);
  // Older staff clients also send a Payload-style data envelope.
  const input = body && typeof body === "object" && "data" in body ? body.data : body;
  const result = await saveAdminQuote(id, input, request.headers);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.statusCode });

  return NextResponse.json({
    id: result.id,
    status: result.status,
    assignedTo: result.assignedTo === null ? null : Number(result.assignedTo),
  });
}
