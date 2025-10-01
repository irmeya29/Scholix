import { TrainingWizard } from '@/components/training-wizard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function TrainingPage() {
  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">
          Entraînement / Révision
        </h1>
      </div>
      <div className="flex flex-1 items-start justify-center rounded-lg pt-4">
        <Card className="w-full max-w-3xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-headline">
              Configurez votre séance d'entraînement
            </CardTitle>
            <CardDescription>
              Suivez les étapes pour générer un quiz d'entraînement personnalisé
              et approfondi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrainingWizard />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
