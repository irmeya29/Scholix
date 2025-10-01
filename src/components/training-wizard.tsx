
"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { CLASSES, COUNTRIES, LANGUAGES, SUBJECTS } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Loader2, Check, ChevronsUpDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { Progress } from './ui/progress';

const trainingSchema = z.object({
  country: z.string().min(1, 'Le pays est requis.'),
  language: z.string().min(1, 'La langue est requise.'),
  class: z.string().min(1, 'La classe est requise.'),
  subject: z.string().min(1, 'La matière est requise.'),
});

type TrainingFormValues = z.infer<typeof trainingSchema>;

const steps = [
  { id: 'country', label: 'Pays', fields: ['country'] },
  { id: 'language', label: 'Langue', fields: ['language'] },
  { id: 'class', label: 'Classe', fields: ['class'] },
  { id: 'subject', label: 'Matière', fields: ['subject'] },
  { id: 'curriculum', label: 'Programme', fields: [] },
  { id: 'generate', label: 'Génération', fields: [] },
];

export function TrainingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const methods = useForm<TrainingFormValues>({
    resolver: zodResolver(trainingSchema),
    defaultValues: {
      country: 'BF',
      language: 'FR',
      class: '',
      subject: '',
    },
  });

  const { formState, trigger, getValues, watch } = methods;

  const selectedClassValue = watch('class') as keyof typeof SUBJECTS.primaire;

  const availableSubjects = useMemo(() => {
    if (!selectedClassValue) return [];
    const selectedClass = CLASSES.find((c) => c.value === selectedClassValue);
    if (!selectedClass) return [];

    if (selectedClass.level === 'primaire') {
      return SUBJECTS.primaire[selectedClassValue] || [];
    }
    if (selectedClass.level === 'secondaire') return SUBJECTS.secondaire;
    if (selectedClass.level === 'technique') return [...SUBJECTS.secondaire, ...SUBJECTS.technique];

    return [];
  }, [selectedClassValue]);

  const nextStep = async () => {
    const fields = steps[currentStep].fields as (keyof TrainingFormValues)[];
    const isValid = await trigger(fields);
    if (isValid) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const onSubmit = (data: TrainingFormValues) => {
    setIsLoading(true);
    // TODO: Implement quiz generation based on selected curriculum topics
    console.log('Final data:', data);
    const params = new URLSearchParams({
        lang: data.language,
        country: data.country,
        class: data.class,
        subject: data.subject,
        type: 'training' // Add a type to differentiate from rapid quiz
      });
      router.push(`/quiz/play?${params.toString()}`);
  }

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-8">
        <Progress value={progress} className="h-2" />

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {currentStep === 0 && (
              <FormField
                control={methods.control}
                name="country"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-lg font-medium">Dans quel pays étudiez-vous ?</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" role="combobox" className={cn('w-full justify-between', !field.value && 'text-muted-foreground')}>
                            {field.value ? COUNTRIES.find((country) => country.value === field.value)?.label : 'Sélectionnez un pays'}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                        <Command>
                          <CommandInput placeholder="Rechercher un pays..." />
                          <CommandEmpty>Aucun pays trouvé.</CommandEmpty>
                          <CommandList>
                            <CommandGroup>
                              {COUNTRIES.map((country) => (
                                <CommandItem value={country.label} key={country.value} onSelect={() => methods.setValue('country', country.value)}>
                                  <Check className={cn('mr-2 h-4 w-4', country.value === field.value ? 'opacity-100' : 'opacity-0')} />
                                  {country.label}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {currentStep === 1 && (
                <FormField
                    control={methods.control}
                    name="language"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel className="text-lg font-medium">En quelle langue souhaitez-vous vous entraîner ?</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Choisissez une langue" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {LANGUAGES.map(lang => (
                                <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}

            {currentStep === 2 && (
                 <FormField
                    control={methods.control}
                    name="class"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel className="text-lg font-medium">Quelle est votre classe ?</FormLabel>
                        <Select onValueChange={(value) => {
                            field.onChange(value);
                            methods.setValue('subject', '');
                        }} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Choisissez votre classe" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {CLASSES.map(c => (
                                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}
            
            {currentStep === 3 && (
                 <FormField
                    control={methods.control}
                    name="subject"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel className="text-lg font-medium">Quelle matière voulez-vous réviser ?</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!selectedClassValue}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder={!selectedClassValue ? "Choisissez une classe d'abord" : "Choisissez une matière"} /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {availableSubjects.map(subject => (
                                <SelectItem key={subject.value} value={subject.value}>{subject.label}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}

            {currentStep === 4 && (
                <div className="text-center">
                     <h3 className="text-2xl font-bold tracking-tight">Bientôt disponible</h3>
                     <p className="text-sm text-muted-foreground">La sélection du programme scolaire sera bientôt disponible.</p>
                </div>
            )}
            {currentStep === 5 && (
                <div className="text-center">
                    <h3 className="text-2xl font-bold tracking-tight">Prêt à commencer ?</h3>
                    <p className="text-sm text-muted-foreground">Cliquez sur "Lancer l'entraînement" pour générer votre quiz.</p>
                </div>
            )}

          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between pt-4">
          <Button type="button" variant="ghost" onClick={prevStep} disabled={currentStep === 0}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Précédent
          </Button>
          
          {currentStep < steps.length - 2 ? (
            <Button type="button" onClick={nextStep} style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
              Suivant
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : currentStep === steps.length - 2 ? (
             <Button type="button" onClick={nextStep} style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                Finaliser
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
          ) : (
            <Button type="submit" disabled={isLoading} style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Lancer l'entraînement
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
}

    