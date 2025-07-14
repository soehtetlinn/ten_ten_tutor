// src/ai/flows/suggest-course-tags.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow that suggests relevant tags for a course based on its description.
 *
 * - suggestCourseTags - A function that takes a course description as input and returns a list of suggested tags.
 * - SuggestCourseTagsInput - The input type for the suggestCourseTags function.
 * - SuggestCourseTagsOutput - The return type for the suggestCourseTags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCourseTagsInputSchema = z.object({
  courseDescription: z
    .string()
    .describe('The description of the course for which tags are to be suggested.'),
});
export type SuggestCourseTagsInput = z.infer<typeof SuggestCourseTagsInputSchema>;

const SuggestCourseTagsOutputSchema = z.object({
  tags: z
    .array(z.string())
    .describe('An array of suggested tags for the course, based on the description.'),
});
export type SuggestCourseTagsOutput = z.infer<typeof SuggestCourseTagsOutputSchema>;

export async function suggestCourseTags(input: SuggestCourseTagsInput): Promise<SuggestCourseTagsOutput> {
  return suggestCourseTagsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCourseTagsPrompt',
  input: {schema: SuggestCourseTagsInputSchema},
  output: {schema: SuggestCourseTagsOutputSchema},
  prompt: `You are an expert in online education and course tagging.
  Given the description of a course, suggest 5-10 relevant tags that will help students find the course when searching.
  The tags should be single words or short phrases.
  Return the tags as a JSON array of strings.

  Course Description: {{{courseDescription}}}`,
});

const suggestCourseTagsFlow = ai.defineFlow(
  {
    name: 'suggestCourseTagsFlow',
    inputSchema: SuggestCourseTagsInputSchema,
    outputSchema: SuggestCourseTagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
