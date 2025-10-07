
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState, useMemo, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { CLASSES, COUNTRIES, LANGUAGES, SUBJECTS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Loader2, Check, ChevronsUpDown } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";

const quizSetupSchema = z.object({
  language: z.string().min(1, "La langue est requise."),
  country: z.string().min(1, "Le pays est requis."),
  class: z.string().min(1, "La classe est requise."),
  subject: z.string().min(1, "La matière est requise."),
});

type QuizSetupFormValues = z.infer<typeof quizSetupSchema>;

export function QuizSetupForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [hasOfflineQuiz, setHasOfflineQuiz] = useState(false);
  const [countryPopoverOpen, setCountryPopoverOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const offlineQuiz = localStorage.getItem("lastQuiz");
      setHasOfflineQuiz(!!offlineQuiz);
    }
  }, []);

  const form = useForm<QuizSetupFormValues>({
    resolver: zodResolver(quizSetupSchema),
    defaultValues: {
      language: "FR",
      country: "BF",
      class: "",
      subject: "",
    },
  });

  const selectedClassValue = form.watch("class") as keyof typeof SUBJECTS.primaire;

  const availableSubjects = useMemo(() => {
    if (!selectedClassValue) return [];
    const selectedClass = CLASSES.find(c => c.value === selectedClassValue);
    if (!selectedClass) return [];

    if (selectedClass.level === 'primaire') {
      return SUBJECTS.primaire[selectedClassValue] || [];
    }
    if (selectedClass.level === 'secondaire') return SUBJECTS.secondaire;
    if (selectedClass.level === 'technique') return [...SUBJECTS.secondaire, ...SUBJECTS.technique];
    
    return [];
  }, [selectedClassValue]);

  function onSubmit(data: QuizSetupFormValues) {
    setIsLoading(true);
    toast({ title: "Préparation du quiz...", description: "L'IA concocte vos questions." });
    
    const params = new URLSearchParams({
      lang: data.language,
      country: data.country,
      class: data.class,
      subject: data.subject,
    });
    router.push(`/quiz/play?${params.toString()}`);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
            control={form.control}
            name="language"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Langue</FormLabel>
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
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Pays</FormLabel>
                  <Popover open={countryPopoverOpen} onOpenChange={setCountryPopoverOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? COUNTRIES.find(
                                (country) => country.value === field.value
                              )?.label
                            : "Sélectionnez un pays"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                      <Command>
                        <CommandInput placeholder="Rechercher un pays..." />
                        <CommandEmpty>Aucun pays trouvé.</CommandEmpty>
                        <CommandList>
                            <ScrollArea className="h-72">
                                <CommandGroup>
                                {COUNTRIES.map((country) => (
                                    <CommandItem
                                    value={country.label}
                                    key={country.value}
                                    onSelect={() => {
                                        form.setValue("country", country.value);
                                        setCountryPopoverOpen(false);
                                    }}
                                    >
                                    <Check
                                        className={cn(
                                        "mr-2 h-4 w-4",
                                        country.value === field.value
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                    />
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
            <FormField
            control={form.control}
            name="class"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Classe</FormLabel>
                <Select onValueChange={(value) => {
                    field.onChange(value);
                    form.setValue('subject', '');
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
            <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Matière</FormLabel>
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
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto flex-grow" style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Lancer le Quiz
            </Button>
            {hasOfflineQuiz && (
                <Button asChild variant="outline" className="w-full sm:w-auto">
                    <Link href="/quiz/play?source=offline">Rejouer le dernier quiz (hors ligne)</Link>
                </Button>
            )}
        </div>
      </form>
    </Form>
  );
}
