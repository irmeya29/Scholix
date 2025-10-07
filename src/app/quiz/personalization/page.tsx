'use client';

import { useUser, useFirestore } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function PersonalizationPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleTestSave = async () => {
    console.log('[DEBUG] Test de sauvegarde démarré.');

    if (!user || !firestore) {
      console.error('[FATAL_DEBUG] User ou Firestore non disponible.', { user, firestore });
      toast({
        variant: 'destructive',
        title: 'Erreur Critique',
        description: 'Utilisateur ou service de base de données non initialisé.',
      });
      return;
    }

    console.log('[DEBUG] Utilisateur trouvé. UID:', user.uid);
    const userRef = doc(firestore, 'users', user.uid);
    console.log('[DEBUG] Référence du document:', userRef.path);

    const testData = {
      testField: `Hello from ${user.uid} at ${new Date().toLocaleTimeString()}`,
      lastUpdate: serverTimestamp(),
    };
    console.log('[DEBUG] Données à sauvegarder:', testData);

    try {
      await updateDoc(userRef, testData);
      console.log('[SUCCESS_DEBUG] Le document a été mis à jour avec succès !');
      toast({
        title: 'Succès !',
        description: 'Le test de sauvegarde a fonctionné.',
        className: 'bg-green-100 dark:bg-green-900 border-green-400',
      });
    } catch (error: any) {
      console.error('[FATAL_DEBUG] Erreur lors de la mise à jour du document:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur de Sauvegarde',
        description: `Le test a échoué. Vérifiez la console (F12) pour les détails. Code: ${error.code}`,
      });
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Page de Débogage</h1>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed shadow-sm p-8 text-center">
        <h3 className="text-2xl font-bold tracking-tight">
          Test de Sauvegarde Firestore
        </h3>
        <p className="text-sm text-muted-foreground mt-2 mb-4">
          Cliquez sur le bouton ci-dessous pour tenter une écriture dans la base de données.
          <br />
          Ouvrez la console (F12) pour voir les journaux de débogage.
        </p>
        <Button onClick={handleTestSave} size="lg">
          Lancer le Test de Sauvegarde
        </Button>
      </div>
    </>
  );
}
