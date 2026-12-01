// src/actions/distributors/submitInquiry.action.ts
import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';

export interface SubmitInquiryResult {
  message: string;
  data: {
    success: boolean;
    id: string;
  };
}

export const submitInquiry = defineAction({
  input: z.object({
    fullName: z.string().trim().min(2),
    phone: z.string().trim().min(8),
    email: z.string().trim().email(),
    comments: z.string().trim().min(2).max(500),
    acceptPrivacy: z.literal(true),
  }),
  handler: async (_input): Promise<SubmitInquiryResult> => {
    try {
      const id = crypto.randomUUID();
      return {
        message: 'Inquiry submitted successfully',
        data: {
          success: true,
          id,
        },
      };
    } catch {
      throw new ActionError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to process distributor inquiry',
      });
    }
  },
});
