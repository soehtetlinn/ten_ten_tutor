'use server';
/**
 * @fileOverview An AI flow for verifying payment screenshots.
 *
 * - verifyPayment - A function that verifies a payment screenshot.
 * - VerifyPaymentInput - The input type for the verifyPayment function.
 * - VerifyPaymentOutput - The return type for the verifyPayment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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


export async function verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentOutput> {
  return verifyPaymentFlow(input);
}

const prompt = ai.definePrompt({
    name: 'verifyPaymentPrompt',
    input: {schema: VerifyPaymentInputSchema},
    output: {schema: VerifyPaymentOutputSchema},
    prompt: `You are an expert financial auditor. Your task is to verify a payment by analyzing a screenshot of a transaction receipt.

    You must determine if the payment is valid based on the following criteria:
    1. The screenshot must clearly show a transaction has been completed.
    2. The transaction amount must be equal to or greater than the expected amount.
    
    Expected Amount: {{{expectedAmount}}} {{{expectedCurrency}}}

    Analyze the provided screenshot and determine if the payment is valid. If it is not valid, provide a clear reason.
    
    Screenshot: {{media url=screenshotDataUri}}`,
});

const verifyPaymentFlow = ai.defineFlow(
    {
        name: 'verifyPaymentFlow',
        inputSchema: VerifyPaymentInputSchema,
        outputSchema: VerifyPaymentOutputSchema,
    },
    async (input) => {
        const {output} = await prompt(input);
        return output!;
    }
);
