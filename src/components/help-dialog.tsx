
// src/components/help-dialog.tsx
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

const faqItems = [
    {
      question: "Comment fonctionne le Quiz Rapide ?",
      answer: "Le Quiz Rapide génère un test de 10 questions basé sur la classe et la matière que vous choisissez. C'est un excellent moyen de tester rapidement vos connaissances sur un sujet."
    },
    {
      question: "À quoi sert l'Entraînement / Révision ?",
      answer: "Ce mode vous permet de choisir des chapitres spécifiques de votre programme scolaire pour un entraînement ciblé. Les questions sont plus complexes, comme celles que vous pourriez trouver dans un devoir."
    },
    {
      question: "Comment ma progression est-elle calculée ?",
      answer: "Votre score total représente le nombre de bonnes réponses. Vous gagnez aussi des points d'expérience (XP) pour chaque bonne réponse, ce qui vous permet de monter de niveau et de débloquer des badges."
    },
    {
      question: "Puis-je utiliser l'application hors ligne ?",
      answer: "Oui ! Après avoir généré un quiz une fois, vous pouvez y rejouer hors ligne en utilisant l'option 'Rejouer le dernier quiz' sur la page d'accueil du quiz. Cependant, les explications de l'IA et la sauvegarde de la progression nécessitent une connexion internet."
    }
  ];
  
export function HelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="cursor-pointer hover:bg-muted/80">
            <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle>Besoin d'aide?</CardTitle>
                <CardDescription>
                Consultez notre FAQ ou contactez le support.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                <Button size="sm" className="w-full">
                Aide
                </Button>
            </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Centre d'aide</DialogTitle>
           <DialogDescription>
            Trouvez les réponses à vos questions ici.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <h4 className="text-lg font-semibold mb-2">Questions fréquentes</h4>
            <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger>{item.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                        {item.answer}
                    </AccordionContent>
                </AccordionItem>
            ))}
            </Accordion>
        </div>
      </DialogContent>
    </Dialog>
  );
}
