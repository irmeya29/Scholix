import { ScholixLogo } from "@/components/icons/logo";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50">
      <ScholixLogo className="h-24 w-24 text-primary mb-4" />
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
