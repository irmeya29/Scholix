'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Loader2, ShieldCheck, ShieldAlert, Users } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { getAllUsersAction } from '@/app/actions';

interface AppUser {
    uid: string;
    email?: string;
    displayName?: string;
    disabled: boolean;
    creationTime: string;
}

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  const fetchUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    const fetchedUsers = await getAllUsersAction();
    if (fetchedUsers.length === 0) {
        console.log("getAllUsersAction returned an empty array.");
    }
    setUsers(fetchedUsers as AppUser[]);
    setIsLoadingUsers(false);
  }, []);

  useEffect(() => {
    if (!isUserLoading) {
      const isAdmin = user?.email === 'fayamajacob@gmail.com';
      if (!isAdmin) {
        setTimeout(() => router.push('/quiz'), 3000);
      } else {
        setIsAuthorized(true);
        fetchUsers();
      }
    }
  }, [user, isUserLoading, router, fetchUsers]);

  if (isUserLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="flex justify-center">
              <ShieldAlert className="h-8 w-8 text-destructive" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium">Accès non autorisé</p>
            <p className="text-muted-foreground mt-2">
                Vous allez être redirigé.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center">
        <ShieldCheck className="h-6 w-6 mr-2 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">
          Panneau d'administration
        </h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Utilisateurs</CardTitle>
          <CardDescription>
            Liste de tous les utilisateurs inscrits dans l'application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingUsers ? (
             <div className="flex justify-center items-center h-40">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : users.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>UID</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.uid}>
                    <TableCell>{u.email}</TableCell>
                    <TableCell className="font-mono text-xs">{u.uid}</TableCell>
                    <TableCell>
                      <Badge variant={u.disabled ? 'destructive' : 'secondary'}>
                        {u.disabled ? 'Désactivé' : 'Actif'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {/* Action buttons will go here */}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10">
                <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Aucun utilisateur trouvé</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    La liste des utilisateurs apparaîtra ici.
                </p>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
