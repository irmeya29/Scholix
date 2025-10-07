
"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider, useFieldArray } from 'react-hook-form';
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
import { getCurriculumAction } from '@/app/actions';
import type { CurriculumTopic } from '@/ai/flows/get-curriculum-flow';
import { Checkbox } from './ui/checkbox';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertTriangle } from 'lucide-react';

const trainingSchema = z.object({
  country: z.string().min(1, 'Le pays est requis.'),
  language: z.string().min(1, 'La langue est requise.'),
  class: z.string().min(1, 'La classe est requise.'),
  subject: z.string().min(1, 'La matière est requise.'),
  curriculumTopics: z.array(z.string()).refine(value => value.some(item => item), {
    message: "Vous devez sélectionner au moins un chapitre.",
  }),
});

type TrainingFormValues = z.infer<typeof trainingSchema>;

const steps = [
  { id: 'country', label: 'Pays', fields: ['country'] },
  { id: 'language', label: 'Langue', fields: ['language'] },
  { id: 'class', label: 'Classe', fields: ['class'] },
  { id: 'subject', label: 'Matière', fields: ['subject'] },
  { id: 'curriculum', label: 'Programme', fields: ['curriculumTopics'] },
  { id: 'generate', label: 'Génération', fields: [] },
];

export function TrainingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingCurriculum, setIsFetchingCurriculum] = useState(false);
  const [curriculumData, setCurriculumData] = useState<CurriculumTopic[] | null>(null);
  const [curriculumError, setCurriculumError] = useState<string | null>(null);
  const [countryPopoverOpen, setCountryPopoverOpen] = useState(false);

  const router = useRouter();

  const methods = useForm<TrainingFormValues>({
    resolver: zodResolver(trainingSchema),
    defaultValues: {
      country: 'BF',
      language: 'FR',
      class: '',
      subject: '',
      curriculumTopics: [],
    },
  });

  const { formState, trigger, getValues, watch, control } = methods;
  
  const { fields, append, replace } = useFieldArray({
    control,
    name: "curriculumTopics",
  });

  const selectedClassValue = watch('class') as keyof typeof SUBJECTS.primaire;
  const countryValue = watch('country');
  const classValue = watch('class');
  const subjectValue = watch('subject');
  const selectedTopics = watch('curriculumTopics');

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
  
  const fetchCurriculum = async () => {
    const country = COUNTRIES.find(c => c.value === countryValue)?.label;
    const gradeLevel = CLASSES.find(c => c.value === classValue)?.label;
    const subject = availableSubjects.find(s => s.value === subjectValue)?.label;

    if (!country || !gradeLevel || !subject) return;

    setIsFetchingCurriculum(true);
    setCurriculumError(null);
    try {
        const topics = await getCurriculumAction({ country, gradeLevel, subject });
        if (topics) {
            setCurriculumData(topics);
            replace([]); // Clear previous selections
        } else {
            setCurriculumError("Impossible de récupérer le programme scolaire. Veuillez réessayer.");
        }
    } catch (error) {
        setCurriculumError("Une erreur est survenue lors de la récupération du programme.");
    } finally {
        setIsFetchingCurriculum(false);
    }
  };

  useEffect(() => {
    if (currentStep === 4 && (!curriculumData || curriculumError)) { // Curriculum step
      fetchCurriculum();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);


  const nextStep = async () => {
    const fields = steps[currentStep].fields as (keyof TrainingFormValues)[];
    const isValid = await trigger(fields);
    if (isValid) {
      if (currentStep === 3) { // After subject selection, reset curriculum
        setCurriculumData(null);
        setCurriculumError(null);
        replace([]);
      }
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
    const params = new URLSearchParams({
        lang: data.language,
        country: data.country,
        class: data.class,
        subject: data.subject,
        type: 'training',
        topics: data.curriculumTopics.join(','),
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
            className="min-h-[300px]"
          >
            {currentStep === 0 && (
              <FormField
                control={methods.control}
                name="country"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-lg font-medium">Dans quel pays étudiez-vous ?</FormLabel>
                    <Popover open={countryPopoverOpen} onOpenChange={setCountryPopoverOpen}>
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
                            <ScrollArea className='h-72'>
                                <CommandGroup>
                                {COUNTRIES.map((country) => (
                                    <CommandItem value={country.label} key={country.value} onSelect={() => {
                                        methods.setValue('country', country.value);
                                        setCountryPopoverOpen(false);
                                    }}>
                                    <Check className={cn('mr-2 h-4 w-4', country.value === field.value ? 'opacity-100' : 'opacity-0')} />
                                    {country.label}
                                    </CommandItem>
                                ))}
                                </CommandGroup>
                            </ScrollArea>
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
                <div className="space-y-4">
                    <FormLabel className="text-lg font-medium">Sur quels chapitres voulez-vous vous entraîner ?</FormLabel>
                    {isFetchingCurriculum && (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="ml-4 text-muted-foreground">Chargement du programme scolaire...</p>
                        </div>
                    )}
                    {curriculumError && (
                         <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Erreur</AlertTitle>
                            <AlertDescription>{curriculumError}</AlertDescription>
                        </Alert>
                    )}
                    {!isFetchingCurriculum && curriculumData && (
                        <FormField
                            control={control}
                            name="curriculumTopics"
                            render={() => (
                                <FormItem>
                                    <ScrollArea className="h-72 w-full rounded-md border p-4">
                                        {curriculumData.map((item) => (
                                        <FormField
                                            key={item.id}
                                            control={control}
                                            name="curriculumTopics"
                                            render={({ field }) => {
                                            return (
                                                <FormItem
                                                key={item.id}
                                                className="flex flex-row items-start space-x-3 space-y-0 mb-4"
                                                >
                                                <FormControl>
                                                    <Checkbox
                                                    checked={field.value?.includes(item.topic)}
                                                    onCheckedChange={(checked) => {
                                                        return checked
                                                        ? field.onChange([...(field.value || []), item.topic])
                                                        : field.onChange(
                                                            field.value?.filter(
                                                                (value) => value !== item.topic
                                                            )
                                                            )
                                                    }}
                                                    />
                                                </FormControl>
                                                <FormLabel className="font-normal text-sm w-full">
                                                    <p className="font-semibold">{item.topic}</p>
                                                    <ul className="list-disc pl-5 mt-1 text-xs text-muted-foreground">
                                                        {item.subtopics.map(sub => <li key={sub}>{sub}</li>)}
                                                    </ul>
                                                </FormLabel>
                                                </FormItem>
                                            )
                                            }}
                                        />
                                        ))}
                                    </ScrollArea>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>
            )}
            {currentStep === 5 && (
                <div className="text-center flex flex-col justify-center items-center h-full">
                    <h3 className="text-2xl font-bold tracking-tight">Prêt à commencer ?</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto mt-2">
                        Cliquez sur "Lancer l'entraînement" pour générer un quiz approfondi basé sur les chapitres que vous avez sélectionnés.
                    </p>
                </div>
            )}

          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between pt-4">
          <Button type="button" variant="ghost" onClick={prevStep} disabled={currentStep === 0 || isLoading}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Précédent
          </Button>
          
          {currentStep < steps.length - 2 ? (
            <Button type="button" onClick={nextStep} style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}
                disabled={formState.isSubmitting || (currentStep === 4 && (isFetchingCurriculum || !curriculumData))}
            >
              Suivant
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : currentStep === steps.length - 2 ? (
             <Button type="button" onClick={nextStep} style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}
                disabled={formState.isSubmitting || isFetchingCurriculum || !curriculumData || selectedTopics.length === 0}
             >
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
