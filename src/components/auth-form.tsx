
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth, useFirestore } from "@/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  UserCredential,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const signUpSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
  username: z.string().min(3, { message: "Pseudo must be at least 3 characters" }),
});

const signInSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

type SignUpValues = z.infer<typeof signUpSchema>;
type SignInValues = z.infer<typeof signInSchema>;

const AppleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" {...props}><path fill="currentColor" d="M19.1 12.7C19.2 10.3 21 8.8 21 8.8c-1-1.6-2.5-1.9-3-2c-1.5-.2-2.9.9-3.7.9s-1.8-.9-3.2-.9c-2.4 0-4.5 2-4.5 5.1c0 2.2 1.3 4.4 2.4 5.8c1.1 1.4 2.3 3.2 4.1 3.2c1.7 0 2.4-1.1 4.1-1.1c1.7 0 2.6 1.1 4.1 1.1c.1 0 .2 0 .2 0c-1.9-1.2-2.9-3-3.4-4.4c-1.1-2.9-.6-5.2-.6-5.2zM12.4 5.6c.9-1.1 1.6-2.6 1.4-4.1c-1.4.1-2.9 1-3.8 2.1c-.8 1-1.6 2.6-1.3 4c1.6-.1 2.8-1 3.7-2z"/></svg>
);
const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" {...props}><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06c-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09c0-.73.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12c0 1.78.43 3.45 1.18 4.93z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1C7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
);
const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" {...props}><path fill="currentColor" d="M12 2.04c-5.5 0-10 4.49-10 10.02c0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.84c0-2.51 1.49-3.9 3.78-3.9c1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z"/></svg>
);

function ForgotPasswordDialog() {
    return (
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mot de passe oublié ?</AlertDialogTitle>
            <AlertDialogDescription>
              Veuillez contacter l’administrateur par WhatsApp au numéro suivant pour récupérer votre mot de passe : 0022666337089
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>Compris</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
    )
}

export default function AuthForm() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register: registerSignIn,
    handleSubmit: handleSignInSubmit,
    formState: { errors: signInErrors },
  } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

  const {
    register: registerSignUp,
    handleSubmit: handleSignUpSubmit,
    formState: { errors: signUpErrors },
  } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) });

  const createUserProfile = async (userCred: UserCredential, username?: string) => {
    if (!firestore) return;
    const user = userCred.user;
    const userRef = doc(firestore, "users", user.uid);

    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
        console.log(`[DEBUG] Profile for user ${user.uid} already exists. Skipping creation.`);
        return; 
    }

    const isAdmin = user.email === 'fayamajacob@gmail.com';

    console.log(`[DEBUG] Creating new profile for user ${user.uid}.`);
    const profileData = {
      id: user.uid,
      email: user.email,
      username: username || user.displayName || user.email?.split('@')[0],
      country: 'BF',
      gradeLevel: '',
      preferredLanguage: 'FR',
      theme: 'theme-scholix-light',
      soundsEnabled: true,
      avatar: 'robot',
      score: 0,
      xp: 0,
      quizzesCompleted: 0,
      createdAt: serverTimestamp(),
      lastUpdate: serverTimestamp(),
      // New fields for subscription management
      isAdmin: isAdmin,
      accountStatus: 'trial', // New users start with a trial
      quizCount: 0, // Initialize quiz count for trial
      subscriptionEndDate: null,
      activationDate: null,
    };
    await setDoc(userRef, profileData);
    console.log(`[DEBUG] Profile for user ${user.uid} created successfully.`);
  };


  const onSignIn: SubmitHandler<SignInValues> = async (data) => {
    if (!auth) return;
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({
        title: "Connexion réussie!",
        description: "Bienvenue à nouveau.",
      });
      router.push("/quiz");
    } catch (error: any) {
      console.error(error);
      let description = "Une erreur inconnue est survenue.";
      if (error && error.code) {
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            description = "L'adresse e-mail ou le mot de passe est incorrect. Veuillez réessayer.";
        } else {
            description = error.message;
        }
      }
      toast({
        variant: "destructive",
        title: "Oh oh! Une erreur est survenue.",
        description,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSignUp: SubmitHandler<SignUpValues> = async (data) => {
    if (!auth) return;
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      await createUserProfile(userCredential, data.username);
      toast({
        title: "Inscription réussie!",
        description: "Votre compte a été créé.",
      });
      router.push("/quiz");
    } catch (error: any) {
      console.error(error);
      let description = "Une erreur inconnue est survenue.";
       if (error && error.code) {
        if (error.code === 'auth/email-already-in-use') {
            description = "Cette adresse e-mail est déjà utilisée par un autre compte.";
        } else {
            description = error.message;
        }
      }
      toast({
        variant: "destructive",
        title: "Oh oh! Une erreur est survenue.",
        description,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const onSocialLogin = async (providerName: string) => {
    if (!auth) return;
    setIsLoading(true);
    try {
      let provider;
      if (providerName === 'Google') {
        provider = new GoogleAuthProvider();
      } else {
        toast({ title: `La connexion avec ${providerName} n'est pas encore implémentée.` });
        setIsLoading(false);
        return;
      }
      const userCredential = await signInWithPopup(auth, provider);
      await createUserProfile(userCredential);
      toast({ title: `Connexion avec ${providerName} réussie!` });
      router.push("/quiz");
    } catch (error: any) {
        console.error(error);
        toast({
            variant: "destructive",
            title: "Oh oh! Une erreur est survenue.",
            description: error.message,
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <AlertDialog>
        <Card className="w-full max-w-md shadow-2xl bg-card/80 backdrop-blur-sm">
        <Tabs defaultValue="signin" className="w-full">
            <CardHeader>
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Se connecter</TabsTrigger>
                <TabsTrigger value="signup">S'inscrire</TabsTrigger>
            </TabsList>
            </CardHeader>
            <TabsContent value="signin">
            <form onSubmit={handleSignInSubmit(onSignIn)}>
                <CardHeader className="pt-0">
                <CardTitle className="font-headline">Bienvenue!</CardTitle>
                <CardDescription>
                    Connectez-vous pour continuer votre aventure.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email-in">Email</Label>
                    <Input id="email-in" type="email" placeholder="m@example.com" {...registerSignIn("email")} />
                    {signInErrors.email && <p className="text-sm text-destructive">{signInErrors.email.message}</p>}
                </div>
                <div className="space-y-2">
                    <div className="flex items-center">
                        <Label htmlFor="password-in">Mot de passe</Label>
                        <AlertDialogTrigger asChild>
                            <Button variant="link" className="ml-auto inline-block px-0 text-sm">
                                J’ai oublié mon mot de passe
                            </Button>
                        </AlertDialogTrigger>
                    </div>
                    <Input id="password-in" type="password" {...registerSignIn("password")} />
                    {signInErrors.password && <p className="text-sm text-destructive">{signInErrors.password.message}</p>}
                </div>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                <Button type="submit" className="w-full" disabled={isLoading} style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "Se connecter"}
                </Button>
                </CardFooter>
            </form>
            </TabsContent>
            <TabsContent value="signup">
            <form onSubmit={handleSignUpSubmit(onSignUp)}>
                <CardHeader className="pt-0">
                <CardTitle className="font-headline">Créer un compte</CardTitle>
                <CardDescription>
                    Rejoignez Scholix et commencez à apprendre.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="username-up">Pseudo</Label>
                    <Input id="username-up" placeholder="Votre pseudo" {...registerSignUp("username")} />
                    {signUpErrors.username && <p className="text-sm text-destructive">{signUpErrors.username.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email-up">Email</Label>
                    <Input id="email-up" type="email" placeholder="m@example.com" {...registerSignUp("email")} />
                    {signUpErrors.email && <p className="text-sm text-destructive">{signUpErrors.email.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password-up">Mot de passe</Label>
                    <Input id="password-up" type="password" {...registerSignUp("password")} />
                    {signUpErrors.password && <p className="text-sm text-destructive">{signUpErrors.password.message}</p>}
                </div>
                </CardContent>
                <CardFooter>
                <Button type="submit" className="w-full" disabled={isLoading} style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "S'inscrire"}
                </Button>
                </CardFooter>
            </form>
            </TabsContent>
            <CardFooter className="flex flex-col gap-4 pt-0">
                <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                    Ou continuer avec
                    </span>
                </div>
                </div>
                <div className="grid grid-cols-3 gap-2 w-full">
                    <Button variant="outline" onClick={() => onSocialLogin('Google')} disabled={isLoading}><GoogleIcon className="h-5 w-5"/></Button>
                    <Button variant="outline" onClick={() => onSocialLogin('Facebook')} disabled={isLoading}><FacebookIcon className="h-5 w-5"/></Button>
                    <Button variant="outline" onClick={() => onSocialLogin('Apple')} disabled={isLoading}><AppleIcon className="h-5 w-5"/></Button>
                </div>
            </CardFooter>
        </Tabs>
        </Card>
        <ForgotPasswordDialog />
    </AlertDialog>
  );
}
