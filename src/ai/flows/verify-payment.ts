'use server';
/**
 * @fileOverview An AI flow for verifying payment screenshots.
 *
 * - verifyPayment - A function that verifies a payment screenshot.
 */

import {ai} from '@/ai/genkit';
import {
    VerifyPaymentInputSchema,
    VerifyPaymentOutputSchema,
    type VerifyPaymentInput,
    type VerifyPaymentOutput
} from '@/lib/payment-verification-types';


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
