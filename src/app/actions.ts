"use server";

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import type { QuizQuestion } from "@/lib/types";
import { ai } from "@/ai/genkit";
import { z } from "zod";

const MultipleChoiceSchema = z.object({
  options: z.array(z.string()).length(4),
  correctAnswer: z.string(),
});

/**
 * Generates a full quiz with multiple-choice options.
 * This is a workaround because the provided `generateQuizQuestions` flow only returns question strings.
 * This action first gets the questions, then uses a separate ad-hoc prompt to generate options for each question.
 */
export async function getQuizAction(input: GenerateQuizQuestionsInput): Promise<QuizQuestion[] | null> {
  try {
    const { questions: questionStrings } = await generateQuizQuestions(input);
    if (!questionStrings || questionStrings.length === 0) {
      throw new Error("AI failed to generate questions.");
    }

    const quizQuestions: QuizQuestion[] = [];

    const mcqPrompt = ai.definePrompt(
      {
        name: "mcqGenerator",
        input: { schema: z.object({ question: z.string() }) },
        output: { schema: MultipleChoiceSchema },
        prompt: `For the following academic question, please generate a JSON object containing four multiple-choice options and the correct answer.
        - The 'options' field should be an array of 4 strings.
        - The 'correctAnswer' field should be one of the strings from the 'options' array.
        - Ensure variety in the incorrect options, making them plausible but wrong.

        Question: {{{question}}}
        `,
      },
    );


    for (const q of questionStrings) {
      const { output } = await mcqPrompt({ question: q });

      if (output) {
        quizQuestions.push({
          question: q,
          options: output.options,
          correctAnswer: output.correctAnswer,
        });
      }
    }

    if (quizQuestions.length === 0) {
      throw new Error("Failed to generate multiple choice options for questions.");
    }

    return quizQuestions;
  } catch (error) {
    console.error("Error in getQuizAction:", error);
    return null;
  }
}

export async function getExplanationAction(input: ExplainAnswerInput): Promise<string | null> {
  try {
    const { explanation } = await explainAnswer(input);
    return explanation;
  } catch (error) {
    console.error("Error in getExplanationAction:", error);
    return "Désolé, une erreur est survenue lors de la génération de l'explication.";
  }
}
