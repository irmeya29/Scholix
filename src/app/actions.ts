// src/app/actions.ts
"use server";

import { generateQuizQuestions, type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { explainAnswer, type ExplainAnswerInput } from "@/ai/flows/explain-answer";
import { getCurriculum, type GetCurriculumInput, type CurriculumTopic } from "@/ai/flows/get-curriculum-flow";
import type { QuizQuestion } from "@/lib/types";

// IMPORTANT: Do not import from the barrel file `@/firebase`, it will cause a circular dependency.
import { initializeFirebase } from '@/firebase/index';
import { runTransaction, doc, collection, serverTimestamp } from "firebase/firestore";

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
        const { firestore } = initializeFirebase();
        const userRef = doc(firestore, "users", userId);
        const quizHistoryCollectionRef = collection(firestore, `users/${userId}/quizHistory`);

        await runTransaction(firestore, async (transaction) => {
            const userDoc = await transaction.get(userRef);
            
            const currentData = userDoc.data() || {};
            
            // Ensure fields exist before incrementing
            const currentScore = typeof currentData.score === 'number' ? currentData.score : 0;
            const currentXp = typeof currentData.xp === 'number' ? currentData.xp : 0;
            const currentQuizzesCompleted = typeof currentData.quizzesCompleted === 'number' ? currentData.quizzesCompleted : 0;

            const newScore = currentScore + score;
            const newXp = currentXp + (score * 10); // 10 XP per correct answer
            const newQuizzesCompleted = currentQuizzesCompleted + 1;

            transaction.update(userRef, {
                score: newScore,
                xp: newXp,
                quizzesCompleted: newQuizzesCompleted,
                lastUpdate: serverTimestamp()
            });

            const newHistoryRef = doc(quizHistoryCollectionRef);
            transaction.set(newHistoryRef, {
                questions,
                score,
                date: serverTimestamp()
            });
        });

        return { success: true };

    } catch (e: any) {
        console.error("updateUserProgressAction Transaction failed: ", e);
        return { success: false, error: e.message || "La transaction a échoué." };
    }
}
