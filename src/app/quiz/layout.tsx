// src/app/quiz/layout.tsx
'use client';

import Link from 'next/link';
import {
  Bell,
  Book,
  Bot,
  CircleUser,
  Ghost,
  Heart,
  Home,
  LineChart,
  Menu,
  Rocket,
  Settings,
  Shield,
  Star,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import React from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ScholixLogo } from '@/components/icons/logo';
import { Mascot } from '@/components/icons/mascot';
import { HelpDialog } from '@/components/help-dialog';
import { useToast } from '@/hooks/use-toast';

interface UserProfile {
  username?: string;
  avatar?: string;
}

const AVATAR_MAP: Record<string, React.ReactNode> = {
    robot: <Mascot state="idle" className="h-full w-full" />,
    ghost: <Ghost className="h-5 w-5" />,
    heart: <Heart className="h-5 w-5" />,
    rocket: <Rocket className="h-5 w-5" />,
    star: <Star className="h-5 w-5" />,
    sun: <Sun className="h-5 w-5" />,
};

function ChangePasswordDialog() {
    const { toast } = useToast();

    const handleChangePassword = () => {
        // In a real implementation, you would use Firebase Auth's sendPasswordResetEmail function
        // For now, we'll just show a confirmation toast as a placeholder.
        toast({
            title: "Email de réinitialisation envoyé",
            description: "Veuillez vérifier votre boîte de réception pour changer votre mot de passe.",
        });
    }

    return (
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Changer votre mot de passe ?</AlertDialogTitle>
            <AlertDialogDescription>
              Nous pouvons vous envoyer un lien sécurisé pour réinitialiser votre mot de passe. 
              Voulez-vous que nous envoyions un e-mail à votre adresse enregistrée ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogTrigger asChild>
                <Button variant="outline">Annuler</Button>
            </AlertDialogTrigger>
            <AlertDialogAction onClick={handleChangePassword}>
                Envoyer l'e-mail
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
    )
}

function UserProfileDisplay() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);
  
  const selectedAvatar = profile?.avatar ? AVATAR_MAP[profile.avatar] : null;

  if (isUserLoading || isProfileLoading) {
    return (
      <Button variant="secondary" size="icon" className="rounded-full">
        <CircleUser className="h-5 w-5" />
      </Button>
    );
  }

  return (
    <AlertDialog>
        <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
            <Avatar className="h-8 w-8">
                {selectedAvatar}
                <AvatarFallback><UserIcon className="h-5 w-5" /></AvatarFallback>
            </Avatar>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            <DropdownMenuLabel>{profile?.username || 'Mon Compte'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link href="/quiz/personalization">Paramètres</Link>
            </DropdownMenuItem>
             <AlertDialogTrigger asChild>
                <DropdownMenuItem>
                    <span>Changer le mot de passe</span>
                </DropdownMenuItem>
            </AlertDialogTrigger>
            <DropdownMenuItem asChild>
                <a href="mailto:support@scholix.app">Support</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
            <Link href="/">Se déconnecter</Link>
            </DropdownMenuItem>
        </DropdownMenuContent>
        </DropdownMenu>
        <ChangePasswordDialog />
    </AlertDialog>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useUser();
  const isAdmin = user?.email === 'fayamajacob@gmail.com';

  const navItems = [
    { href: '/quiz', icon: Home, label: 'Quiz Rapide' },
    { href: '/quiz/training', icon: Bot, label: 'Entraînement / Révision' },
    { href: '/quiz/scores', icon: LineChart, label: 'Scores et Progression' },
    { href: '/quiz/personalization', icon: Settings, label: 'Personnalisation' },
    { href: '/quiz/library', icon: Book, label: 'Bibliothèque' },
  ];

  if (isAdmin) {
    navItems.push({ href: '/quiz/admin', icon: Shield, label: 'Administration'});
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/quiz" className="flex items-center gap-2 font-semibold">
              <ScholixLogo className="h-8 w-8 text-primary" />
              <span className="">Scholix</span>
            </Link>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-auto p-4">
            <HelpDialog />
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <nav className="grid gap-2 text-lg font-medium">
                <Link
                  href="#"
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  <ScholixLogo className="h-8 w-8 text-primary" />
                  <span className="sr-only">Scholix</span>
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto">
                <HelpDialog />
              </div>
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            {/* Can add a search bar here if needed */}
          </div>
          <UserProfileDisplay />
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
