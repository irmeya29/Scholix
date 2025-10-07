'use server';

/**
 * @fileOverview A quiz question generation AI agent.
 *
 * - generateQuizQuestions - A function that handles the quiz question generation process.
 * - GenerateQuizQuestionsInput - The input type for the generateQuizQuestions function.
 * - GenerateQuizQuestionsOutput - The return type for the generateQuizQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QuizQuestionSchema = z.object({
  question: z.string().describe('The quiz question.'),
  options: z.array(z.string()).length(4).describe('An array of 4 multiple-choice options.'),
  correctAnswer: z.string().describe('The correct answer from the options.'),
});

const GenerateQuizQuestionsInputSchema = z.object({
  gradeLevel: z.string().describe('The grade level of the student.'),
  subject: z.string().describe('The subject of the quiz questions.'),
  language: z.enum(['FR', 'EN']).describe('The language of the quiz questions.'),
  country: z.string().describe('The country for which to tailor the curriculum.'),
  topics: z.optional(z.array(z.string())).describe('Optional list of specific topics to focus on for training quizzes.')
});
export type GenerateQuizQuestionsInput = z.infer<typeof GenerateQuizQuestionsInputSchema>;

const GenerateQuizQuestionsOutputSchema = z.object({
  questions: z.array(QuizQuestionSchema).describe('An array of 10 generated quiz questions.'),
});
export type GenerateQuizQuestionsOutput = z.infer<typeof GenerateQuizQuestionsOutputSchema>;

export async function generateQuizQuestions(input: GenerateQuizQuestionsInput): Promise<GenerateQuizQuestionsOutput> {
  return generateQuizQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizQuestionsPrompt',
  input: {schema: GenerateQuizQuestionsInputSchema},
  output: {schema: GenerateQuizQuestionsOutputSchema},
  prompt: `You are an expert educator specializing in generating quiz questions for students.

You will use the grade level, subject, language, and country to generate relevant and challenging quiz questions. The questions should be adapted as much as possible to the school curriculum of the chosen country. For each question, provide 4 multiple choice options and identify the correct answer.

Grade Level: {{{gradeLevel}}}
Subject: {{{subject}}}
Language: {{{language}}}
Country: {{{country}}}
{{#if topics}}
The quiz should focus on the following topics:
{{#each topics}}
- {{{this}}}
{{/each}}
For training quizzes, the questions should be longer and more complex, like those found in a school assignment. For example, in mathematics, you can include word problems.
{{/if}}

Generate 10 quiz questions in the specified language. The questions should be appropriate for the given grade level, subject and country's curriculum.

For language FR, translate the questions and options into French.
`,
});

const generateQuizQuestionsFlow = ai.defineFlow(
  {
    name: 'generateQuizQuestionsFlow',
    inputSchema: GenerateQuizQuestionsInputSchema,
    outputSchema: GenerateQuizQuestionsOutputSchema,
    // Add retry logic for transient errors like model overload
    retry: {
        maxAttempts: 2,
        backoff: {
          delay: '2s',
          multiplier: 2
        }
    }
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
