// src/ai/flows/ai-video-script-generation.ts
'use server';
/**
 * @fileOverview AI-powered video script generator for course promotions.
 *
 * - aiVideoScriptGeneration - A function that generates a video script.
 * - AiVideoScriptGenerationInput - The input type for the aiVideoScriptGeneration function.
 * - AiVideoScriptGenerationOutput - The return type for the aiVideoScriptGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiVideoScriptGenerationInputSchema = z.object({
  courseName: z.string().describe('The name of the course.'),
  targetAudience: z.string().describe('The target audience for the course.'),
  courseDescription: z.string().describe('A brief description of the course.'),
  instructorName: z.string().describe('The name of the instructor.'),
  uniqueSellingPoints: z
    .string()
    .describe('The unique selling points of the course, comma separated.'),
  desiredTone: z
    .string()
    .describe(
      'The desired tone of the video script (e.g., professional, friendly, energetic).' &&
        'Limit to one or two words'
    ),
});
export type AiVideoScriptGenerationInput = z.infer<
  typeof AiVideoScriptGenerationInputSchema
>;

const AiVideoScriptGenerationOutputSchema = z.object({
  script: z.string().describe('The generated video script.'),
});
export type AiVideoScriptGenerationOutput = z.infer<
  typeof AiVideoScriptGenerationOutputSchema
>;

export async function aiVideoScriptGeneration(
  input: AiVideoScriptGenerationInput
): Promise<AiVideoScriptGenerationOutput> {
  return aiVideoScriptGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiVideoScriptGenerationPrompt',
  input: {schema: AiVideoScriptGenerationInputSchema},
  output: {schema: AiVideoScriptGenerationOutputSchema},
  prompt: `You are an AI video script generator, skilled in creating engaging video scripts for online courses.

  Based on the course information provided, generate a concise video script that highlights the course's key features and benefits.

  Course Name: {{courseName}}
  Target Audience: {{targetAudience}}
  Course Description: {{courseDescription}}
  Instructor Name: {{instructorName}}
  Unique Selling Points: {{uniqueSellingPoints}}
  Desired Tone: {{desiredTone}}

  The script should be approximately 30-60 seconds in length and suitable for a promotional video.

  The video script should be in the following format:
  [SCENE START]
  [NARRATOR/INSTRUCTOR NAME]: [DIALOGUE]
  [SCENE END]

  The unique selling points should be weaved into the script.

  Example:
  [SCENE START]
  [NARRATOR]: Are you a student looking to improve your grades?
  [SCENE END]
  [SCENE START]
  [NARRATOR]: Our course can help you achieve the grades you've always dreamed of.
  [SCENE END]
  `,
});

const aiVideoScriptGenerationFlow = ai.defineFlow(
  {
    name: 'aiVideoScriptGenerationFlow',
    inputSchema: AiVideoScriptGenerationInputSchema,
    outputSchema: AiVideoScriptGenerationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
