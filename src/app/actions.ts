// src/app/actions.ts
"use server";

// IMPORTANT: Load environment variables for server-side code.
// Next.js handles this automatically, no need for dotenv.

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

// IMPORTANT: Do not import from the barrel file `@/firebase`, it will cause a circular dependency.

// Helper function to initialize Firebase Admin SDK in a robust, idempotent way
let adminApp: App | null = null;
function initializeAdminApp(): App {
  if (adminApp) {
    return adminApp;
  }

  const existingApps = getApps();
  if (existingApps.length) {
    adminApp = existingApps[0];
    return adminApp;
  }
  
  console.log("Attempting to initialize Firebase Admin SDK...");

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (!serviceAccountKey) {
    console.error("FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.");
    throw new Error("Server configuration error: Missing service account key.");
  }

  try {
    // We need to parse the JSON string from the environment variable
    const serviceAccount = JSON.parse(serviceAccountKey);
    console.log("Successfully parsed service account key.");
    adminApp = initializeApp({
      credential: cert(serviceAccount)
    });
    return adminApp;
  } catch (e: any) {
    console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY or initialize app:", e.message);
    throw new Error("Server configuration error: Invalid service account key.");
  }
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
    console.log(`[Server Action] Received request to update progress for user: ${userId} with score: ${score}`);
    try {
        const adminApp = initializeAdminApp();
        const firestore = getFirestore(adminApp);
        
        const userRef = firestore.collection("users").doc(userId);
        const quizHistoryCollectionRef = userRef.collection("quizHistory");

        // Use a transaction to ensure both writes succeed or fail together.
        await firestore.runTransaction(async (transaction) => {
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
        
        console.log(`[Server Action] Successfully updated progress for user: ${userId}`);
        return { success: true };

    } catch (e: any) {
        console.error("[Server Action] Transaction failed: ", e);
        // Return a serializable error object to the client
        return { success: false, error: e.message || "La transaction a échoué." };
    }
}
