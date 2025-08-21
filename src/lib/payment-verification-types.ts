// src/lib/payment-verification-types.ts
import { z } from 'zod';

export const VerifyPaymentInputSchema = z.object({
  screenshotDataUri: z
    .string()
    .describe(
      "A screenshot of the payment receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  expectedAmount: z.number().describe('The expected deposit amount.'),
  expectedCurrency: z.enum(['USD', 'MMK']).describe('The expected currency.'),
});
export type VerifyPaymentInput = z.infer<typeof VerifyPaymentInputSchema>;

export const VerifyPaymentOutputSchema = z.object({
    isValid: z.boolean().describe('Whether the payment is valid.'),
    reason: z.string().describe('The reason why the payment is valid or not.'),
    amount: z.number().optional().describe('The amount detected in the screenshot.'),
    currency: z.string().optional().describe('The currency detected in the screenshot.'),
});
export type VerifyPaymentOutput = z.infer<typeof VerifyPaymentOutputSchema>;
