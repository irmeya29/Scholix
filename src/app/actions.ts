
// src/app/actions.ts
"use server";

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";
import * as admin from 'firebase-admin';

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

function initializeFirebaseAdmin() {
    // Si l'application admin par défaut n'est pas déjà initialisée...
    if (admin.apps.length === 0) {
        try {
            // ...initialisez-la.
            // Dans un environnement Google Cloud (comme App Hosting), le SDK détecte
            // automatiquement les informations d'identification.
            admin.initializeApp();
            console.log("Firebase Admin SDK initialized successfully in action.");
        } catch (error: any) {
            console.error("Critical error during Firebase Admin initialization in action:", error);
            // Propagez une erreur claire si l'initialisation échoue.
            throw new Error(`Failed to initialize Firebase Admin: ${error.message}`);
        }
    }
}


export async function getAllUsersAction(): Promise<any[]> {
    console.log("getAllUsersAction called on server");
    
    // Assure que le SDK Admin est initialisé
    initializeFirebaseAdmin();

    try {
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
        // Propagez l'erreur pour qu'elle soit visible côté client
        throw new Error(`Failed to fetch users: ${error.message}`);
    }
}
