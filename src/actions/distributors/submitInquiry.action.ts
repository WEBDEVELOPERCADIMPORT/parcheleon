// src/actions/distributors/submitInquiry.action.ts
import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro:schema';
import {
  DistributorServiceError,
  submitDistributorInquiry,
} from '../../services/distributors/distributor.service';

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
  handler: async (input): Promise<SubmitInquiryResult> => {
    try {
      const { id } = await submitDistributorInquiry({
        name: input.fullName,
        email_address: input.email,
        phone: input.phone,
        message: input.comments,
      });

      return {
        message: 'Inquiry submitted successfully',
        data: {
          success: true,
          id,
        },
      };
    } catch (error) {
      if (error instanceof DistributorServiceError) {
        throw new ActionError({
          code:
            error.statusCode >= 400 && error.statusCode < 500
              ? 'BAD_REQUEST'
              : 'INTERNAL_SERVER_ERROR',
          message: error.message,
        });
      }

      console.error('[submitInquiry] Unexpected error:', error);
      throw new ActionError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to process distributor inquiry',
      });
    }
  },
});
