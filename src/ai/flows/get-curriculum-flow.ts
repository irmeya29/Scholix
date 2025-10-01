'use server';
/**
 * @fileOverview A flow that fetches the curriculum for a given subject, class, and country.
 *
 * - getCurriculum - A function that handles the curriculum fetching process.
 * - GetCurriculumInput - The input type for the getCurriculum function.
 * - GetCurriculumOutput - The return type for the getCurriculum function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetCurriculumInputSchema = z.object({
  gradeLevel: z.string().describe('The grade level of the student.'),
  subject: z.string().describe('The subject.'),
  country: z.string().describe('The country for which to tailor the curriculum.'),
});
export type GetCurriculumInput = z.infer<typeof GetCurriculumInputSchema>;

const CurriculumTopicSchema = z.object({
    id: z.string().describe('A unique identifier for the topic, e.g., "algebra-linear-equations".'),
    topic: z.string().describe('The main topic or chapter title.'),
    subtopics: z.array(z.string()).describe('A list of subtopics or key concepts within this chapter.'),
});
export type CurriculumTopic = z.infer<typeof CurriculumTopicSchema>;

const GetCurriculumOutputSchema = z.object({
  topics: z.array(CurriculumTopicSchema).describe('An array of curriculum topics.'),
});
export type GetCurriculumOutput = z.infer<typeof GetCurriculumOutputSchema>;

export async function getCurriculum(input: GetCurriculumInput): Promise<GetCurriculumOutput> {
  return getCurriculumFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCurriculumPrompt',
  input: {schema: GetCurriculumInputSchema},
  output: {schema: GetCurriculumOutputSchema},
  prompt: `You are an expert in global education systems. Your task is to provide the main curriculum topics for a specific subject, grade level, and country.

Return a list of the main chapters or topics. For each topic, provide a short list of the key concepts or subtopics covered.

Country: {{{country}}}
Grade Level: {{{gradeLevel}}}
Subject: {{{subject}}}
`,
});

const getCurriculumFlow = ai.defineFlow(
  {
    name: 'getCurriculumFlow',
    inputSchema: GetCurriculumInputSchema,
    outputSchema: GetCurriculumOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
