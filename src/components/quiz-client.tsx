
"use client";

import { useState, useEffect, useMemo } from "react";
import type { QuizQuestion } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getExplanationAction } from "@/app/actions";
import { Mascot, type MascotState } from "./icons/mascot";
import { cn } from "@/lib/utils";
import { Loader2, Lightbulb, ArrowRight, CheckCircle, XCircle, RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from "next/link";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
  } from "@/components/ui/accordion"
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, runTransaction, serverTimestamp, collection } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';

type QuizClientProps = {
  initialQuestions?: QuizQuestion[];
  source: 'online' | 'offline';
};

interface UserProfile {
    soundsEnabled?: boolean;
    username?: string;
    score?: number;
    xp?: number;
    quizzesCompleted?: number;
}

export default function QuizClient({ initialQuestions, source }: QuizClientProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userProfileRef);

  const [questions, setQuestions] = useState<QuizQuestion[]>(initialQuestions || []);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplanationLoading, setIsExplanationLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setIsClient(true);
    if (source === 'offline') {
      const savedQuiz = localStorage.getItem("lastQuiz");
      if (savedQuiz) {
        setQuestions(JSON.parse(savedQuiz));
      }
    } else if (initialQuestions) {
        localStorage.setItem("lastQuiz", JSON.stringify(initialQuestions));
    }
  }, [source, initialQuestions]);
  
  const currentQuestion = useMemo(() => questions[currentQuestionIndex], [questions, currentQuestionIndex]);
  const isFinished = currentQuestionIndex >= questions.length;

  const handleAnswerSelect = (answer: string) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
  };

  const handleCheckAnswer = () => {
    if (!selectedAnswer) return;
    setIsAnswered(true);
  };
  
  useEffect(() => {
    if (isAnswered) {
      const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
      if (isCorrect) {
        setScore(score + 1);
        setMascotState("happy");
        if (userProfile?.soundsEnabled) {
          console.log("[DEBUG] Playing correct sound...");
          try {
             new Audio('/sounds/correct-answer.mp3').play();
          } catch (e) {
            console.error("[DEBUG] Failed to play correct answer sound", e);
          }
        }
        toast({ title: "Bonne réponse!", className: "bg-green-100 dark:bg-green-900 border-green-400" });
      } else {
        setMascotState("sad");
        if (userProfile?.soundsEnabled) {
          console.log("[DEBUG] Playing wrong sound...");
            try {
                new Audio('/sounds/wrong-answer.mp3').play();
            } catch(e) {
                console.error("[DEBUG] Failed to play wrong answer sound", e);
            }
        }
        toast({ title: "Mauvaise réponse...", variant: "destructive" });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAnswered]); // Dependencies intentionally limited

  const handleNextQuestion = () => {
    setCurrentQuestionIndex(currentQuestionIndex + 1);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setMascotState("idle");
    setExplanation(null);
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setMascotState("idle");
  };

  const handleGetExplanation = async () => {
    if (!isAnswered) return;
    setIsExplanationLoading(true);
    const currentMascotState = selectedAnswer === currentQuestion.correctAnswer ? 'happy' : 'sad';
    setMascotState("thinking");
    const result = await getExplanationAction({
      question: currentQuestion.question,
      answer: currentQuestion.correctAnswer,
    });
    setExplanation(result);
    setIsExplanationLoading(false);
    // Restore mascot state after thinking
    setMascotState(currentMascotState);
  };
  
  useEffect(() => {
    const saveProgress = async () => {
      if (!isFinished || !user || !firestore || source !== 'online' || isSaving) return;
  
      console.log(`[DEBUG] Quiz finished. Attempting to save progress for user: ${user.uid} with score: ${score}`);
      setIsSaving(true);
  
      try {
        const userRef = doc(firestore, "users", user.uid);
        const quizHistoryCollectionRef = collection(userRef, "quizHistory");
  
        await runTransaction(firestore, async (transaction) => {
          const userDoc = await transaction.get(userRef);
          
          if (!userDoc.exists()) {
              throw "Document does not exist!";
          }

          const currentScore = userDoc.data()?.score || 0;
          const currentXp = userDoc.data()?.xp || 0;
          const currentQuizzesCompleted = userDoc.data()?.quizzesCompleted || 0;

          const newScore = currentScore + score;
          const newXp = currentXp + score * 10;
          const newQuizzesCompleted = currentQuizzesCompleted + 1;
  
          transaction.update(userRef, {
            score: newScore,
            xp: newXp,
            quizzesCompleted: newQuizzesCompleted,
            lastUpdate: serverTimestamp(),
          });
  
          // THIS WAS THE BUG: A reference to a NEW document must be created first.
          const newHistoryRef = doc(quizHistoryCollectionRef);
          transaction.set(newHistoryRef, {
            questions,
            score,
            date: serverTimestamp(),
          });
        });
  
        console.log(`[DEBUG] Transaction successfully committed for user: ${user.uid}`);
        toast({ title: "Progression sauvegardée!" });
  
      } catch (error: any) {
        console.error("[DEBUG] Transaction failed: ", error);
        toast({
          variant: "destructive",
          title: "Erreur de sauvegarde",
          description: "Votre progression n'a pas pu être sauvegardée.",
        });
      } finally {
        setIsSaving(false);
      }
    };
  
    if (isFinished) {
      saveProgress();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFinished, user, firestore, score, source, questions]);


  if (!isClient || (questions.length === 0 && source !== 'online')) {
    return (
        <Alert variant="destructive" className="max-w-md mx-auto">
            <AlertTitle>Aucun quiz trouvé</AlertTitle>
            <AlertDescription>
                Aucun quiz hors ligne n'a été trouvé. Veuillez vous connecter à internet pour en générer un nouveau.
                <Button asChild className="mt-4 w-full">
                    <Link href="/quiz">Créer un nouveau quiz</Link>
                </Button>
            </AlertDescription>
        </Alert>
    );
  }

  if (isFinished) {
    const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
    return (
      <Card className="w-full max-w-2xl mx-auto text-center shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Quiz Terminé!</CardTitle>
          <div className="flex justify-center my-4">
            <Mascot state={percentage > 60 ? "happy" : "sad"} className="w-40 h-40" />
          </div>
          <CardDescription className="text-lg">
            Votre score est de
          </CardDescription>
          <p className="text-5xl font-bold text-primary">{score} / {questions.length}</p>
          <p className="text-2xl font-semibold text-accent">{percentage}%</p>
          {isSaving && <div className="flex items-center justify-center mt-2"><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Sauvegarde de la progression...</div>}
        </CardHeader>
        <CardFooter className="flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={handleRestart} size="lg">
                <RotateCw className="mr-2 h-4 w-4" />
                Recommencer
            </Button>
            <Button asChild size="lg" variant="outline">
                <Link href="/quiz">Nouveau Quiz</Link>
            </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-center mb-2">
            <CardTitle className="font-headline text-primary">Question {currentQuestionIndex + 1}/{questions.length}</CardTitle>
            <div className="font-bold text-lg">Score: {score}</div>
          </div>
          <Progress value={((currentQuestionIndex + 1) / questions.length) * 100} className="w-full" />
          <p className="text-xl md:text-2xl text-center pt-6 font-semibold">{currentQuestion.question}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, index) => {
              const isCorrect = option === currentQuestion.correctAnswer;
              const isSelected = option === selectedAnswer;
              return (
                <Button
                  key={index}
                  variant="outline"
                  className={cn(
                    "h-auto p-4 text-base whitespace-normal justify-start text-left",
                    isAnswered && isCorrect && "bg-green-100 border-green-500 text-green-900 hover:bg-green-200 dark:bg-green-900/50 dark:border-green-700 dark:text-green-100",
                    isAnswered && isSelected && !isCorrect && "bg-red-100 border-red-500 text-red-900 hover:bg-red-200 dark:bg-red-900/50 dark:border-red-700 dark:text-red-100",
                    !isAnswered && isSelected && "border-accent ring-2 ring-accent"
                  )}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={isAnswered}
                >
                  {isAnswered ? (
                    isCorrect ? <CheckCircle className="mr-2 text-green-700 dark:text-green-400 shrink-0" /> :
                    isSelected ? <XCircle className="mr-2 text-red-700 dark:text-red-400 shrink-0" /> : <div className="w-6 mr-2 shrink-0"/>
                  ) : <div className="w-6 mr-2 shrink-0"/>}
                  {option}
                </Button>
              );
            })}
          </div>

          {isAnswered && (
             <Accordion type="single" collapsible className="w-full">
             <AccordionItem value="item-1">
               <AccordionTrigger onClick={handleGetExplanation} disabled={isExplanationLoading || source === 'offline'}>
                { isExplanationLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Chargement...</> : <><Lightbulb className="mr-2 h-4 w-4" />Explication de l'IA</> }
                {source === 'offline' && <span className="text-xs text-muted-foreground ml-2">(Indisponible hors ligne)</span>}
               </AccordionTrigger>
               <AccordionContent className="prose dark:prose-invert max-w-none text-base p-4 bg-muted/50 rounded-b-md">
                 {explanation || "Cliquez pour générer une explication."}
               </AccordionContent>
             </AccordionItem>
           </Accordion>
          )}

        </CardContent>
        <CardFooter className="flex items-center justify-between">
            <Mascot state={mascotState} className="w-24 h-24" />
            {!isAnswered ? (
                <Button onClick={handleCheckAnswer} disabled={!selectedAnswer} size="lg" style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                    Vérifier
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            ) : (
                <Button onClick={handleNextQuestion} size="lg">
                    Question suivante
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            )}
        </CardFooter>
      </Card>
    </div>
  );
}
