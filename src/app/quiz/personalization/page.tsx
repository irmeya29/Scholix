'use client';

import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEffect } from 'react';
import { useDoc } from '@/firebase/firestore/use-doc';

const personalizationSchema = z.object({
  username: z.string().min(3, { message: "Le pseudo doit contenir au moins 3 caractères." }),
  avatar: z.string(),
  theme: z.string(),
  soundsEnabled: z.boolean(),
});

type PersonalizationFormValues = z.infer<typeof personalizationSchema>;

interface UserProfile {
    username?: string;
    avatar?: string;
    theme?: string;
    soundsEnabled?: boolean;
}

export default function PersonalizationPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const form = useForm<PersonalizationFormValues>({
    resolver: zodResolver(personalizationSchema),
    defaultValues: {
        username: '',
        avatar: 'robot',
        theme: 'theme-scholix-light',
        soundsEnabled: true,
    },
  });

  useEffect(() => {
    if (userProfile) {
        form.reset({
            username: userProfile.username || '',
            avatar: userProfile.avatar || 'robot',
            theme: userProfile.theme || 'theme-scholix-light',
            soundsEnabled: userProfile.soundsEnabled !== false,
        });
    }
  }, [userProfile, form]);
  
  useEffect(() => {
    const subscription = form.watch((value) => {
        if(value.theme) {
            document.documentElement.className = value.theme;
        }
    });
    return () => subscription.unsubscribe();
  }, [form]);


  const onSubmit = async (data: PersonalizationFormValues) => {
    console.log('[DEBUG] Starting preference save...');

    if (!user || !firestore) {
      console.error('[FATAL_DEBUG] User or Firestore not available.');
      toast({
        variant: 'destructive',
        title: 'Erreur Critique',
        description: 'Utilisateur ou service de base de données non initialisé.',
      });
      return;
    }
    
    const userRef = doc(firestore, 'users', user.uid);
    console.log('[DEBUG] Document reference path:', userRef.path);
    console.log('[DEBUG] Data to save:', data);

    try {
      await updateDoc(userRef, data);
      console.log('[SUCCESS_DEBUG] Document updated successfully!');
      toast({
        title: 'Succès !',
        description: 'Vos préférences ont été sauvegardées.',
        className: 'bg-green-100 dark:bg-green-900 border-green-400',
      });
    } catch (error: any) {
      console.error('[FATAL_DEBUG] Error updating document:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur de Sauvegarde',
        description: `La sauvegarde a échoué. Détails: ${error.message} (Code: ${error.code})`,
      });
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

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Personnalisation</h1>
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-8">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 w-full max-w-lg">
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

                <FormField
                    control={form.control}
                    name="avatar"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Avatar</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Choisissez un avatar" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="robot">Mascotte Scholix</SelectItem>
                                <SelectItem value="user-icon" disabled>Icône utilisateur (bientôt)</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="theme"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Thème Visuel</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Choisissez un thème" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="theme-scholix-light">Scholix Clair</SelectItem>
                                <SelectItem value="theme-scholix-dark">Scholix Sombre</SelectItem>
                                <SelectItem value="theme-forest">Forêt</SelectItem>
                                <SelectItem value="theme-ocean">Océan</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="soundsEnabled"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                Activer les sons
                                </FormLabel>
                            </div>
                            <FormControl>
                                <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sauvegarder les préférences
                </Button>
            </form>
        </Form>
      </div>
    </>
  );
}

    