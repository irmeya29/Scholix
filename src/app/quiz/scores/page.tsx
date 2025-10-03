'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Award, Star, Shield, Trophy } from 'lucide-react';
import { ScholixLogo } from '@/components/icons/logo';
import { Loader2 } from 'lucide-react';

interface UserProfile {
  score: number;
  xp: number;
  quizzesCompleted: number;
  username: string;
}

const LEVEL_THRESHOLDS = {
  bronze: 0,
  silver: 500,
  gold: 2000,
  platinum: 5000,
  diamond: 10000,
};

const getLevel = (xp: number) => {
  if (xp >= LEVEL_THRESHOLDS.diamond) return { name: 'Diamant', icon: Trophy, color: 'text-cyan-400' };
  if (xp >= LEVEL_THRESHOLDS.platinum) return { name: 'Platine', icon: Shield, color: 'text-blue-400' };
  if (xp >= LEVEL_THRESHOLDS.gold) return { name: 'Or', icon: Award, color: 'text-yellow-500' };
  if (xp >= LEVEL_THRESHOLDS.silver) return { name: 'Argent', icon: Star, color: 'text-slate-400' };
  return { name: 'Bronze', icon: Star, color: 'text-amber-700' };
};

export default function ScoresPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const userRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userRef);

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
          <h1 className="text-lg font-semibold md:text-2xl">Scores et Progression</h1>
        </div>
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-8 text-center">
            <div className="flex flex-col items-center gap-2">
                <h3 className="text-2xl font-bold tracking-tight">
                    Connectez-vous pour voir votre progression
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                    Vos scores, badges et succès seront affichés ici.
                </p>
            </div>
        </div>
      </>
    );
  }
  
  const currentLevel = getLevel(userProfile?.xp ?? 0);
  const nextLevelXp = 
      currentLevel.name === 'Diamant' ? userProfile?.xp :
      currentLevel.name === 'Platine' ? LEVEL_THRESHOLDS.diamond :
      currentLevel.name === 'Or' ? LEVEL_THRESHOLDS.platinum :
      currentLevel.name === 'Argent' ? LEVEL_THRESHOLDS.gold :
      LEVEL_THRESHOLDS.silver;

  const xpForCurrentLevel = 
      currentLevel.name === 'Platine' ? LEVEL_THRESHOLDS.platinum :
      currentLevel.name === 'Or' ? LEVEL_THRESHOLDS.gold :
      currentLevel.name === 'Argent' ? LEVEL_THRESHOLDS.silver :
      LEVEL_THRESHOLDS.bronze;
      
  const levelProgress = nextLevelXp && userProfile?.xp ? ((userProfile.xp - xpForCurrentLevel) / (nextLevelXp - xpForCurrentLevel)) * 100 : 0;


  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Scores et Progression de {userProfile?.username || 'l\'utilisateur'}</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Score Total</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProfile?.score ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              Total des bonnes réponses
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points d'Expérience (XP)</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProfile?.xp ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              Continuez pour monter de niveau !
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quiz Terminés</CardTitle>
            <ScholixLogo className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProfile?.quizzesCompleted ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              Nombre total de quiz joués
            </p>
          </CardContent>
        </Card>
      </div>

       <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Votre Niveau</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center text-center">
            <currentLevel.icon className={`h-24 w-24 ${currentLevel.color}`} />
            <p className={`text-2xl font-bold mt-2 ${currentLevel.color}`}>{currentLevel.name}</p>
            {currentLevel.name !== 'Diamant' && nextLevelXp ? (
                <>
                    <Progress value={levelProgress} className="mt-4 w-full" />
                    <p className="text-sm text-muted-foreground mt-2">
                        {nextLevelXp - (userProfile?.xp ?? 0)} XP restants pour le prochain niveau.
                    </p>
                </>
            ) : (
                <p className="text-sm text-muted-foreground mt-2">Vous avez atteint le plus haut niveau !</p>
            )}
        </CardContent>
       </Card>

      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-8">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Badges et Historique - Bientôt disponible
          </h3>
          <p className="text-sm text-muted-foreground">
            Revenez bientôt pour voir vos badges, vos défis quotidiens et l'historique de vos quiz.
          </p>
        </div>
      </div>
    </>
  );
}
