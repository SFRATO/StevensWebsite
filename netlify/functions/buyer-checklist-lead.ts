/**
 * /api/buyer-checklist — public endpoint for /first-time-buyer-checklist.
 * All logic is shared with the other checklist: see _shared/intake/checklist.ts.
 */
import { checklistHandler } from "./_shared/intake/checklist";

export const handler = checklistHandler("buyer");
