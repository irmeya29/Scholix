import { QuizSetupForm } from "@/components/quiz-setup-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function QuizSetupPage() {
  return (
    <div className="flex items-start justify-center">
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
  );
}
