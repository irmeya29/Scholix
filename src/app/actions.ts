
// src/app/actions.ts
"use server";

import * as admin from 'firebase-admin';
import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";

// This function ensures Firebase Admin is initialized only once.
function initializeFirebaseAdmin() {
  // Do nothing if the app is already initialized.
  if (admin.apps.length > 0) {
    return;
  }

  try {
    // Call initializeApp without arguments. In a Google Cloud environment (like App Hosting),
    // the SDK automatically detects the credentials.
    admin.initializeApp();
    console.log("Firebase Admin SDK initialized successfully.");
  } catch (error: any) {
    console.error("CRITICAL: Firebase Admin SDK initialization failed.", error);
    // Re-throw the error to make it visible in the server logs and cause the action to fail.
    throw new Error(`Failed to initialize Firebase Admin: ${error.message}`);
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

export async function getAllUsersAction(): Promise<any[]> {
    console.log("getAllUsersAction called on server");
    
    try {
        // Ensure the SDK is initialized before any use.
        initializeFirebaseAdmin();
        const auth = admin.auth();
        const userRecords = await auth.listUsers();
        console.log(`Found ${userRecords.users.length} user(s)`);
        
        const users = userRecords.users.map(user => ({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            disabled: user.disabled,
            creationTime: user.metadata.creationTime,
        }));
        
        return users;
    } catch (error: any) {
        console.error("Error in getAllUsersAction while fetching users:", error);
        // Propagate the error so it's visible on the client-side
        throw new Error(`Failed to fetch users: ${error.message}`);
    }
}

