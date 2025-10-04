'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Loader2, Check, ChevronsUpDown, Bot, User, Palette, Sparkles, Sun, Moon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CLASSES, COUNTRIES, LANGUAGES } from '@/lib/data';
import { useDoc } from '@/firebase/firestore/use-doc';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const profileSchema = z.object({
  username: z.string().min(3, { message: 'Le pseudo doit contenir au moins 3 caractères.' }),
  country: z.string().min(1, { message: 'Le pays est requis.' }),
  gradeLevel: z.string().min(1, { message: 'La classe est requise.' }),
  preferredLanguage: z.string().min(1, { message: 'La langue est requise.' }),
  theme: z.string().min(1, { message: 'Le thème est requis.' }),
  soundsEnabled: z.boolean(),
  avatar: z.string().min(1, { message: "L'avatar est requis." }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const themes = [
    { value: 'theme-scholix-light', label: 'Scholix Clair', icon: Sun },
    { value: 'theme-scholix-dark', label: 'Scholix Sombre', icon: Moon },
    { value: 'theme-forest', label: 'Forêt', icon: Palette },
    { value: 'theme-ocean', label: 'Océan', icon: Sparkles },
];

const avatars = [
    { value: 'robot', label: 'Robot', icon: Bot },
    { value: 'user', label: 'Utilisateur', icon: User },
]

export default function PersonalizationPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc<ProfileFormValues>(userProfileRef);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: '',
      country: 'BF',
      gradeLevel: '',
      preferredLanguage: 'FR',
      theme: 'theme-scholix-light',
      soundsEnabled: true,
      avatar: 'robot',
    },
  });

  const watchedTheme = form.watch('theme');

  useEffect(() => {
    if (profileData) {
      form.reset(profileData);
    }
  }, [profileData, form]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
        document.body.className = '';
        document.body.classList.add(watchedTheme || 'theme-scholix-light');
    }
  }, [watchedTheme]);

  const onSubmit = async (data: ProfileFormValues) => {
    console.log('[DEBUG] Personnalization onSubmit triggered.');
    if (!firestore || !user) {
      console.error('[DEBUG] Firestore or User not available.');
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Vous devez être connecté pour mettre à jour votre profil.',
      });
      return;
    }
    setIsSubmitting(true);
    console.log('[DEBUG] Attempting to update profile for user:', user.uid);
    console.log('[DEBUG] Data to be saved:', data);
    try {
      const userRef = doc(firestore, 'users', user.uid);
      await updateDoc(userRef, {
        ...data,
        lastUpdate: serverTimestamp(),
      });
      console.log('[DEBUG] Profile update successful.');
      toast({
        title: 'Profil mis à jour !',
        description: 'Vos informations ont été sauvegardées.',
      });
    } catch (error: any) {
      console.error('[FATAL_DEBUG] Error updating profile:', error);
      console.error('[FATAL_DEBUG] Error Code:', error.code);
      console.error('[FATAL_DEBUG] Error Message:', error.message);
      toast({
        variant: 'destructive',
        title: 'Erreur de sauvegarde',
        description: `Impossible de mettre à jour le profil. Erreur: ${error.message}`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = isUserLoading || isProfileLoading;

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <div className="flex items-center">
          <h1 className="text-lg font-semibold md:text-2xl">Personnalisation</h1>
        </div>
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-8 text-center">
          <div className="flex flex-col items-center gap-2">
            <h3 className="text-2xl font-bold tracking-tight">Connectez-vous pour personnaliser votre expérience</h3>
            <p className="text-sm text-muted-foreground mt-2">Votre profil et vos préférences seront disponibles ici.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Personnalisation</h1>
      </div>
      <div className="flex flex-1 justify-center rounded-lg pt-4">
        <Card className="w-full max-w-4xl shadow-lg">
          <CardHeader>
            <CardTitle>Vos Préférences</CardTitle>
            <CardDescription>Mettez à jour vos informations et personnalisez l'apparence de l'application.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <section>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">Profil Utilisateur</h3>
                    <div className="space-y-6">
                        <FormField
                        control={form.control}
                        name="username"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Pseudo</FormLabel>
                            <FormControl>
                                <Input placeholder="Votre pseudo" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        
                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                            control={form.control}
                            name="gradeLevel"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Classe</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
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
                            name="country"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Pays</FormLabel>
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
                                            <CommandItem value={country.label} key={country.value} onSelect={() => form.setValue('country', country.value)}>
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
                        </div>
                    </div>
                </section>

                <section>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">Apparence</h3>
                    <div className="space-y-6">
                        <FormField
                            control={form.control}
                            name="theme"
                            render={({ field }) => (
                                <FormItem className="space-y-3">
                                <FormLabel>Thème Visuel</FormLabel>
                                <FormControl>
                                    <RadioGroup
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    className="grid grid-cols-2 md:grid-cols-4 gap-4"
                                    >
                                    {themes.map((theme) => (
                                        <FormItem key={theme.value} className="flex-1">
                                            <FormControl>
                                                <RadioGroupItem value={theme.value} id={theme.value} className="sr-only" />
                                            </FormControl>
                                            <Label
                                                htmlFor={theme.value}
                                                className={cn(
                                                    "flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer",
                                                    field.value === theme.value && "border-primary"
                                                )}
                                                >
                                                <theme.icon className="mb-2 h-6 w-6" />
                                                {theme.label}
                                            </Label>
                                        </FormItem>
                                    ))}
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="avatar"
                            render={({ field }) => (
                                <FormItem className="space-y-3">
                                <FormLabel>Avatar</FormLabel>
                                <FormControl>
                                    <RadioGroup
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    className="flex gap-4"
                                    >
                                    {avatars.map((avatar) => (
                                        <FormItem key={avatar.value}>
                                            <FormControl>
                                                <RadioGroupItem value={avatar.value} id={avatar.value} className="sr-only" />
                                            </FormControl>
                                            <Label
                                                htmlFor={avatar.value}
                                                className={cn(
                                                    "flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer w-24 h-24",
                                                    field.value === avatar.value && "border-primary"
                                                )}
                                                >
                                                <avatar.icon className="mb-2 h-8 w-8" />
                                                {avatar.label}
                                            </Label>
                                        </FormItem>
                                    ))}
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </section>

                <section>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">Audio & Langue</h3>
                    <div className="space-y-6">
                        <FormField
                            control={form.control}
                            name="soundsEnabled"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">Activer les sons</FormLabel>
                                        <FormDescription>Activer ou désactiver les effets sonores de l'application.</FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormField
                        control={form.control}
                        name="preferredLanguage"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Langue Préférée</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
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
                    </div>
                </section>

                <Button type="submit" disabled={isSubmitting} className="w-full" size="lg" style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Sauvegarder les modifications
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
