import { QuizSetupForm } from "@/components/quiz-setup-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function QuizSetupPage() {
  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Quiz Rapide</h1>
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center p-4">
            <Card className="w-full max-w-2xl shadow-lg">
                <CardHeader>
                    <CardTitle className="text-3xl font-headline">Préparez votre quiz !</CardTitle>
                    <CardDescription>
                        Choisissez vos paramètres pour générer un quiz personnalisé avec l'IA.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <QuizSetupForm />
                </CardContent>
            </Card>
        </div>
      </div>
    </>
  );
}
