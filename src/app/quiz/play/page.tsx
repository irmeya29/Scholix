import { Suspense } from "react";
import QuizClient from "@/components/quiz-client";
import { getQuizAction } from "@/app/actions";
import { type GenerateQuizQuestionsInput } from "@/ai/flows/generate-quiz-questions";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { ScholixLogo } from "@/components/icons/logo";
import { Loader2 } from "lucide-react";

type QuizPageProps = {
  searchParams: {
    lang?: string;
    class?: string;
    subject?: string;
    source?: string;
    country?: string;
    type?: string;
    topics?: string;
  };
};

function QuizLoading() {
    return (
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center p-8 border rounded-lg shadow-lg bg-card min-h-[50vh]">
            <ScholixLogo className="h-24 w-24 text-primary mb-4" />
            <h2 className="text-2xl font-semibold font-headline mb-2">
                Votre quiz est en cours de préparation...
            </h2>
            <p className="text-muted-foreground mb-6">
                Notre IA prépare des questions juste pour vous.
            </p>
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
}

export default function QuizPage({ searchParams }: QuizPageProps) {
  const { lang, class: gradeLevel, subject, source, country, type, topics } = searchParams;

  if (source === 'offline') {
    return (
      <Suspense fallback={<QuizLoading />}>
        <QuizClient source="offline" />
      </Suspense>
    )
  }

  if (!lang || !gradeLevel || !subject || !country) {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-4">
        <Alert variant="destructive" className="max-w-md">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Paramètres manquants</AlertTitle>
            <AlertDescription>
                Certains paramètres du quiz sont manquants. Veuillez retourner en arrière et configurer un nouveau quiz.
            </AlertDescription>
        </Alert>
        <Button asChild>
          <Link href="/quiz">Configurer un Quiz</Link>
        </Button>
      </div>
    );
  }

  const quizParams: GenerateQuizQuestionsInput = {
    gradeLevel,
    subject,
    language: lang === "FR" ? "FR" : "EN",
    country,
  };
  
  if (type === 'training' && topics) {
    quizParams.topics = topics.split(',');
  }

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Quiz en cours</h1>
      </div>
      <div className="flex flex-1 items-start justify-center rounded-lg">
        <Suspense fallback={<QuizLoading />}>
          <QuizLoader quizParams={quizParams} />
        </Suspense>
      </div>
    </>
  );
}

async function QuizLoader({ quizParams }: { quizParams: GenerateQuizQuestionsInput }) {
    const questions = await getQuizAction(quizParams);
    
    if (!questions) {
        return (
            <div className="flex flex-col items-center justify-center text-center gap-4">
                <Alert variant="destructive" className="max-w-md">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Erreur de génération du Quiz</AlertTitle>
                    <AlertDescription>
                        L'IA n'a pas pu générer de questions. Veuillez réessayer ou changer de sujet.
                    </AlertDescription>
                </Alert>
                <Button asChild>
                  <Link href="/quiz">Réessayer</Link>
                </Button>
            </div>
        );
    }

    return <QuizClient initialQuestions={questions} source="online" />;
}
