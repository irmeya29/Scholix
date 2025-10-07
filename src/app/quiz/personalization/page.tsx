
'use client';

import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Loader2, Palette, User, Volume2, Save, Bot, Ghost, Heart, Rocket, Star, Sun } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEffect } from 'react';
import { useDoc } from '@/firebase/firestore/use-doc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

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

const avatarOptions = [
    { value: 'robot', label: 'Mascotte Scholix', icon: Bot },
    { value: 'ghost', label: 'Fantôme', icon: Ghost },
    { value: 'heart', label: 'Cœur', icon: Heart },
    { value: 'rocket', label: 'Fusée', icon: Rocket },
    { value: 'star', label: 'Étoile', icon: Star },
    { value: 'sun', label: 'Soleil', icon: Sun },
];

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
            username: userProfile.username || user?.displayName || '',
            avatar: userProfile.avatar || 'robot',
            theme: userProfile.theme || 'theme-scholix-light',
            soundsEnabled: userProfile.soundsEnabled !== false,
        });
    } else if (user) {
        form.reset({
            username: user.displayName || '',
            avatar: 'robot',
            theme: 'theme-scholix-light',
            soundsEnabled: true,
        });
    }
  }, [userProfile, user, form]);
  
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
        if(name === 'theme' && value.theme) {
            document.documentElement.className = value.theme;
        }
    });
    return () => subscription.unsubscribe();
  }, [form]);


  const onSubmit = async (data: PersonalizationFormValues) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Erreur Critique',
        description: 'Utilisateur ou service de base de données non initialisé.',
      });
      return;
    }
    
    console.log("[DEBUG] Starting preference save for user:", user.uid);
    const userRef = doc(firestore, 'users', user.uid);
    console.log("[DEBUG] Document reference path:", userRef.path);
    console.log("[DEBUG] Data to save:", data);

    try {
      await setDoc(userRef, data, { merge: true });
      console.log("[SUCCESS_DEBUG] Document created/updated successfully!");
      toast({
        title: 'Succès !',
        description: 'Vos préférences ont été sauvegardées.',
        className: 'bg-green-100 dark:bg-green-900 border-green-400',
      });
    } catch (error: any) {
        console.error("[FATAL_DEBUG] Error updating document:", error);
      toast({
        variant: 'destructive',
        title: 'Erreur de Sauvegarde',
        description: `La sauvegarde a échoué : ${error.message}`,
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
      <div className="flex items-center mb-6">
        <h1 className="text-lg font-semibold md:text-2xl">Personnalisation</h1>
      </div>
      <div className="flex flex-1 justify-center">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-2xl space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Profil Utilisateur</CardTitle>
                        <CardDescription>Gérez vos informations de profil public.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <FormField
                            control={form.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center gap-4">
                                        <User className="h-6 w-6 text-muted-foreground" />
                                        <div className="flex-1">
                                            <FormLabel>Pseudo</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Votre pseudo" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </div>
                                    </div>
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="avatar"
                            render={({ field }) => (
                                <FormItem>
                                     <div className="flex items-center gap-4">
                                        <User className="h-6 w-6 text-muted-foreground" />
                                        <div className="flex-1">
                                            <FormLabel>Personnage (Avatar)</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                                <FormControl>
                                                <SelectTrigger><SelectValue placeholder="Choisissez un personnage" /></SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {avatarOptions.map(option => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            <div className="flex items-center gap-2">
                                                                <option.icon className="h-5 w-5" />
                                                                <span>{option.label}</span>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormDescription>Le personnage qui vous représente dans l'application.</FormDescription>
                                            <FormMessage />
                                        </div>
                                    </div>
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Apparence</CardTitle>
                        <CardDescription>Personnalisez l'apparence de l'application.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <FormField
                            control={form.control}
                            name="theme"
                            render={({ field }) => (
                                <FormItem>
                                     <div className="flex items-center gap-4">
                                        <Palette className="h-6 w-6 text-muted-foreground" />
                                        <div className="flex-1">
                                            <FormLabel>Thème Visuel</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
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
                                             <FormDescription>Choisissez votre palette de couleurs préférée.</FormDescription>
                                            <FormMessage />
                                        </div>
                                    </div>
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="soundsEnabled"
                            render={({ field }) => (
                                <FormItem>
                                     <div className="flex items-center gap-4">
                                        <Volume2 className="h-6 w-6 text-muted-foreground" />
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <FormLabel>Effets Sonores</FormLabel>
                                                    <FormDescription>
                                                        Activer ou désactiver les sons pour les bonnes/mauvaises réponses.
                                                    </FormDescription>
                                                </div>
                                                <FormControl>
                                                    <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    />
                                                </FormControl>
                                            </div>
                                        </div>
                                    </div>
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
                
                <Button type="submit" disabled={form.formState.isSubmitting} className="w-full" size="lg">
                    {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Sauvegarder les préférences
                </Button>
            </form>
        </Form>
      </div>
    </>
  );
}
