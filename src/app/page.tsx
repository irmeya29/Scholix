import AuthForm from "@/components/auth-form";
import { Mascot } from "@/components/icons/mascot";
import { ScholixLogo } from "@/components/icons/logo";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-6xl">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-16">
          <div className="flex flex-col items-center justify-center text-center md:items-start md:text-left">
            <div className="flex items-center gap-4 mb-6">
              <ScholixLogo className="h-16 w-16 text-primary" />
              <h1 className="text-5xl font-bold tracking-tighter text-foreground font-headline">
                Scholix
              </h1>
            </div>
            <p className="max-w-md text-xl text-foreground/80 mb-8">
              Apprendre, jouer, réussir. Votre tuteur IA personnel pour le Burkina Faso et au-delà.
            </p>
            <Mascot state="idle" className="w-64 h-64 md:w-80 md:h-80" />
          </div>
          <div className="flex items-center justify-center">
            <AuthForm />
          </div>
        </div>
      </div>
    </main>
  );
}
