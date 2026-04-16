import { z } from "zod";

export const bulkLeadIdsSchema = z.object({
  leadIds: z.array(z.string().uuid()).min(1).max(40),
});
