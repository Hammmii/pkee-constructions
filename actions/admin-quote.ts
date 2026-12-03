"use server";

import { headers } from "next/headers";
import { saveAdminQuote } from "@/lib/admin-quote";

export async function updatePipelineQuote(
  id: string,
  body: { status?: string; assignedTo?: string | null },
) {
  return saveAdminQuote(id, body, await headers());
}
