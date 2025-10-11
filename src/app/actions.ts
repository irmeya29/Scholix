// src/app/actions.ts
"use server";

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";
import { initializeAdminApp, getAdminAuth } from '@/firebase/admin';

/**
 * Generates a full quiz with multiple-choice options.
 */
export async function getQuizAction(input: GenerateQuizQuestionsInput): Promise<QuizQuestion[] | null> {
  try {
    const { questions } = await generateQuizQuestions(input);
    if (!questions || questions.length === 0) {
      throw new Error("AI failed to generate questions.");
    }
    return questions;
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

export async function getCurriculumAction(input: GetCurriculumInput): Promise<CurriculumTopic[] | null> {
    try {
        const { topics } = await getCurriculum(input);
        return topics;
    } catch (error) {
        console.error("Error in getCurriculumAction:", error);
        return null;
    }
}

export async function getAllUsersAction(): Promise<any[]> {
    try {
        initializeAdminApp();
        const auth = getAdminAuth();
        const userRecords = await auth.listUsers();
        
        // We only need a subset of data on the client
        const users = userRecords.users.map(user => ({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            disabled: user.disabled,
            creationTime: user.metadata.creationTime,
        }));
        
        return users;
    } catch (error) {
        console.error("Error in getAllUsersAction:", error);
        return [];
    }
}
