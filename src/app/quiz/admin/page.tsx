'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2, ShieldCheck, ShieldAlert } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!isUserLoading) {
      const isAdmin = user?.email === 'fayamajacob@gmail.com';
      if (!isAdmin) {
        // Not an admin, redirect to the main quiz page after a short delay
        setTimeout(() => router.push('/quiz'), 3000);
      } else {
        setIsAuthorized(true);
      }
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !isAuthorized) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="flex justify-center">
              {isUserLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              ) : (
                <ShieldAlert className="h-8 w-8 text-destructive" />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium">
              {isUserLoading ? 'Vérification des autorisations...' : 'Accès non autorisé'}
            </p>
            <p className="text-muted-foreground mt-2">
              {isUserLoading
                ? 'Veuillez patienter.'
                : 'Vous allez être redirigé.'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // This content is only shown to the authorized admin
  return (
    <>
      <div className="flex items-center">
        <ShieldCheck className="h-6 w-6 mr-2 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">
          Panneau d'administration
        </h1>
      </div>
      <div
        className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm"
        x-chunk="dashboard-02-chunk-1"
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Gestion des utilisateurs
          </h3>
          <p className="text-sm text-muted-foreground">
            Bientôt, vous pourrez activer, désactiver et gérer les abonnements des utilisateurs ici.
          </p>
        </div>
      </div>
    </>
  );
}
