
// src/app/actions.ts
"use server";

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";
import * as admin from 'firebase-admin';
// The service account key is now at the root, so the relative path from src/app is ../../
import serviceAccount from '../../serviceAccountKey.json';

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
    
    if (!admin.apps.length) {
        try {
            console.log("Initializing Firebase Admin SDK...");
             if (!serviceAccount || !serviceAccount.project_id) {
                throw new Error("La clé de compte de service (serviceAccountKey.json) n'est pas chargée correctement. Vérifiez le chemin d'accès et le contenu du fichier.");
            }
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
            });
            console.log("Firebase Admin SDK initialized successfully in action.");
        } catch (error: any) {
            console.error("Critical error during Firebase Admin initialization in action:", error.message);
            // Re-throw a more user-friendly error to be caught by the page
            throw new Error(`Failed to initialize Firebase Admin: ${error.message}`);
        }
    }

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
        throw new Error(`Failed to fetch users: ${error.message}`);
    }
}
