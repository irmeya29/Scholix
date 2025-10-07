
'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, orderBy, query, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, History, BookOpenCheck } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// This type should be expanded if more context is stored per quiz
interface StoredQuiz {
  id: string;
  questions: { subject?: string; question: string }[];
  score: number;
  answeredAt: Timestamp;
}

export default function LibraryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userQuestionsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    // We query the userQuestions subcollection and order results by date
    return query(
        collection(firestore, 'users', user.uid, 'userQuestions'),
        orderBy('answeredAt', 'desc')
    );
  }, [user, firestore]);

  const { data: quizzes, isLoading: isQuizzesLoading } = useCollection<StoredQuiz>(userQuestionsRef);

  const isLoading = isUserLoading || isQuizzesLoading;

  const handleReplay = (quiz: StoredQuiz) => {
    // Save the specific quiz questions to local storage for the play page to pick up
    localStorage.setItem("lastQuiz", JSON.stringify(quiz.questions));
  };


  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Bibliothèque de Quiz</h1>
      </div>

      {isLoading && (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
          <div className="flex flex-col items-center gap-2 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h3 className="text-xl font-bold tracking-tight mt-4">
              Chargement de votre historique...
            </h3>
          </div>
        </div>
      )}

      {!isLoading && !user && (
         <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-8 text-center">
            <div className="flex flex-col items-center gap-2">
                <History className="h-12 w-12 text-muted-foreground" />
                <h3 className="text-2xl font-bold tracking-tight mt-4">
                    Connectez-vous pour voir votre bibliothèque
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                    Votre historique de quiz sera affiché ici.
                </p>
                 <Button asChild className="mt-4">
                    <Link href="/">Se connecter</Link>
                </Button>
            </div>
        </div>
      )}

      {!isLoading && user && quizzes && quizzes.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => {
            const subject = quiz.questions?.[0]?.subject || 'Sujet non défini';
            const date = quiz.answeredAt ? format(quiz.answeredAt.toDate(), "d MMMM yyyy 'à' HH:mm", { locale: fr }) : 'Date inconnue';
            
            return (
              <Card key={quiz.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                        <CardTitle className="text-xl font-headline">{subject}</CardTitle>
                        <CardDescription>{date}</CardDescription>
                    </div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <BookOpenCheck className="h-6 w-6 text-primary" />
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">Score: {quiz.score}/{quiz.questions.length}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full" onClick={() => handleReplay(quiz)}>
                    <Link href="/quiz/play?source=offline">Rejouer ce quiz</Link>
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}

      {!isLoading && user && (!quizzes || quizzes.length === 0) && (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-8 text-center">
            <div className="flex flex-col items-center gap-2">
                <History className="h-12 w-12 text-muted-foreground" />
                <h3 className="text-2xl font-bold tracking-tight mt-4">
                    Votre bibliothèque est vide
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                    Terminez un quiz pour qu'il apparaisse ici.
                </p>
                 <Button asChild className="mt-4">
                    <Link href="/quiz">Commencer un nouveau quiz</Link>
                </Button>
            </div>
        </div>
      )}
    </>
  );
}
