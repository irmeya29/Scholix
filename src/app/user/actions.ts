"use server";

import * as admin from 'firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import type { QuizQuestion } from '@/lib/types';

// Helper function to initialize Firebase Admin SDK
// This is idempotent, meaning it will only initialize the app once.
function initializeAdminApp() {
    if (admin.apps.length > 0) {
        return admin.app();
    }

    // The service account key is retrieved from environment variables.
    // Ensure FIREBASE_SERVICE_ACCOUNT_KEY is set in your environment.
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (!serviceAccountKey) {
        throw new Error("Server configuration error: Missing service account key.");
    }

    try {
        const serviceAccount = JSON.parse(serviceAccountKey);
        return admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    } catch (e: any) {
        throw new Error(`Failed to parse service account key: ${e.message}`);
    }
}


export async function updateUserPreferencesAction(userId: string, preferences: any) {
    try {
        const adminApp = initializeAdminApp();
        const firestore = adminApp.firestore();

        const userRef = firestore.collection('users').doc(userId);
        
        await userRef.update({
            ...preferences,
            lastUpdate: FieldValue.serverTimestamp(),
        });
        
        return { success: true };
    } catch (error: any) {
        console.error('Error in updateUserPreferencesAction:', error);
        return { success: false, error: error.message || 'An unknown error occurred.' };
    }
}

export async function updateUserProgressAction(userId: string, score: number, questions: QuizQuestion[]) {
    try {
        const adminApp = initializeAdminApp();
        const firestore = adminApp.firestore();
        
        const userRef = firestore.collection('users').doc(userId);
        const quizHistoryRef = userRef.collection('quizHistory').doc(); // Create a new doc reference

        // Use a transaction to ensure atomicity
        await firestore.runTransaction(async (transaction) => {
            // 1. Update the user's main stats
            transaction.update(userRef, {
                score: FieldValue.increment(score),
                xp: FieldValue.increment(score * 10),
                quizzesCompleted: FieldValue.increment(1),
            });
            
            // 2. Create the quiz history document
            transaction.set(quizHistoryRef, {
                questions,
                score,
                date: FieldValue.serverTimestamp(),
            });
        });

        return { success: true };

    } catch (error: any) {
        console.error('Error in updateUserProgressAction:', error);
        return { success: false, error: error.message || 'An unknown error occurred.' };
    }
}
