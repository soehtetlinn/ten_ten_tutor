'use server';

/**
 * @fileOverview AI-powered course description generator for instructors.
 *
 * - generateCourseDescription - A function that generates a course description from a basic outline.
 * - GenerateCourseDescriptionInput - The input type for the generateCourseDescription function.
 * - GenerateCourseDescriptionOutput - The return type for the generateCourseDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCourseDescriptionInputSchema = z.object({
  courseTitle: z.string().describe('The title of the course.'),
  courseOutline: z.string().describe('A basic outline of the course content.'),
  targetAudience: z.string().describe('The target audience for the course.'),
  learningObjectives: z.string().describe('The learning objectives of the course.'),
});

export type GenerateCourseDescriptionInput = z.infer<
  typeof GenerateCourseDescriptionInputSchema
>;

const GenerateCourseDescriptionOutputSchema = z.object({
  courseDescription: z.string().describe('A compelling course description.'),
});

export type GenerateCourseDescriptionOutput = z.infer<
  typeof GenerateCourseDescriptionOutputSchema
>;

export async function generateCourseDescription(
  input: GenerateCourseDescriptionInput
): Promise<GenerateCourseDescriptionOutput> {
  return generateCourseDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCourseDescriptionPrompt',
  input: {schema: GenerateCourseDescriptionInputSchema},
  output: {schema: GenerateCourseDescriptionOutputSchema},
  prompt: `You are an expert copywriter specializing in writing engaging course descriptions.

  Based on the following information, generate a compelling course description to attract students.

  Course Title: {{{courseTitle}}}
  Course Outline: {{{courseOutline}}}
  Target Audience: {{{targetAudience}}}
  Learning Objectives: {{{learningObjectives}}}

  Write a description that is concise, informative, and persuasive. Highlight the benefits of taking this course and what students will gain.
  `,
});

const generateCourseDescriptionFlow = ai.defineFlow(
  {
    name: 'generateCourseDescriptionFlow',
    inputSchema: GenerateCourseDescriptionInputSchema,
    outputSchema: GenerateCourseDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
