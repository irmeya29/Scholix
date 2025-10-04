// src/app/actions.ts
"use server";

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

// IMPORTANT: Do not import from the barrel file `@/firebase`, it will cause a circular dependency.

// Helper function to initialize Firebase Admin SDK
function initializeAdminApp() {
  if (getApps().length) {
    return getApps()[0];
  }
  
  // This environment variable is a JSON string of the service account key.
  // It needs to be set in the deployment environment.
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY as string);

  return initializeApp({
    credential: cert(serviceAccount)
  });
}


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

type UpdateUserProgressInput = {
    userId: string;
    score: number;
    questions: QuizQuestion[];
};

export async function updateUserProgressAction({ userId, score, questions }: UpdateUserProgressInput): Promise<{ success: boolean; error?: string }> {
    try {
        const adminApp = initializeAdminApp();
        const firestore = getFirestore(adminApp);
        
        const userRef = firestore.collection("users").doc(userId);
        const quizHistoryCollectionRef = userRef.collection("quizHistory");

        await firestore.runTransaction(async (transaction) => {
            // Atomically update the user's progress using FieldValue.increment
            transaction.update(userRef, {
                score: FieldValue.increment(score),
                xp: FieldValue.increment(score * 10), // 10 XP per correct answer
                quizzesCompleted: FieldValue.increment(1),
                lastUpdate: FieldValue.serverTimestamp()
            });

            // Create a new document for the quiz history
            const newHistoryRef = quizHistoryCollectionRef.doc();
            transaction.set(newHistoryRef, {
                questions,
                score,
                date: FieldValue.serverTimestamp()
            });
        });

        return { success: true };

    } catch (e: any) {
        console.error("updateUserProgressAction Transaction failed: ", e);
        return { success: false, error: e.message || "La transaction a échoué." };
    }
}
