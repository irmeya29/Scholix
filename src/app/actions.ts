// src/app/actions.ts
"use server";

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";
import * as admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

// Define the structure of the service account key for type safety
interface ServiceAccount {
    type: string;
    project_id: string;
    private_key_id: string;
    private_key: string;
    client_email: string;
    client_id: string;
    auth_uri: string;
    token_uri: string;
    auth_provider_x509_cert_url: string;
    client_x509_cert_url: string;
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

function initializeFirebaseAdmin() {
    if (admin.apps.length > 0) {
        return;
    }

    try {
        // Construct an absolute path to the service account key at the project root
        const serviceAccountPath = path.resolve(process.cwd(), 'serviceAccountKey.json');
        
        // Read the file content
        const serviceAccountFile = fs.readFileSync(serviceAccountPath, 'utf8');

        if (!serviceAccountFile) {
             throw new Error("Le fichier serviceAccountKey.json est vide ou n'a pas pu être lu.");
        }
        
        // Parse the file content as JSON
        const serviceAccount: ServiceAccount = JSON.parse(serviceAccountFile);

        // Verify that the parsed object has the required properties
        if (!serviceAccount.project_id || !serviceAccount.private_key) {
            throw new Error("Le fichier serviceAccountKey.json est malformé ou ne contient pas les clés nécessaires (project_id, private_key).");
        }

        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
        console.log("Firebase Admin SDK initialized successfully in action.");

    } catch (error: any) {
        console.error("Critical error during Firebase Admin initialization in action:", error);
        // Re-throw a more user-friendly error to be caught by the page
        throw new Error(`Failed to initialize Firebase Admin: ${error.message}`);
    }
}


export async function getAllUsersAction(): Promise<any[]> {
    console.log("getAllUsersAction called on server");
    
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
        throw new Error(`Failed to fetch users: ${error.message}`);
    }
}
