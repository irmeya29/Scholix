'use client';

import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import type { SVGProps } from "react";

type MascotState = "idle" | "happy" | "thinking" | "sad";

interface MascotProps extends SVGProps<SVGSVGElement> {
  state?: MascotState;
}

export function Mascot({ state = "idle", className, ...props }: MascotProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const getEyeY = () => {
    switch (state) {
      case "sad":
        return 45;
      default:
        return 42;
    }
  };

  const getMouthPath = () => {
    switch (state) {
      case "happy":
        return "M 42 63 Q 50 72 58 63";
      case "sad":
        return "M 42 68 Q 50 60 58 68";
      default:
        return "M 45 65 Q 50 65 55 65";
    }
  };
  
  const getAntennaRotation = () => {
    return state === 'thinking' ? 15 : 0;
  }

  const getBodyTransform = () => {
      if (state === 'thinking') return 'translateX(3px)';
      if (state === 'happy') return 'translateY(-2px)';
      return 'translateY(0)';
  }

  if (!isMounted) {
    // Render a static version on the server or before hydration.
    return (
        <svg
            viewBox="0 0 100 100"
            className={cn("mascot", className)}
            {...props}
        >
            <rect x="30" y="30" width="40" height="40" rx="15" fill="hsl(var(--primary))" />
            <rect x="35" y="25" width="30" height="5" rx="2.5" fill="hsl(var(--primary) / 0.7)" />
            <rect x="35" y="35" width="30" height="20" rx="5" fill="hsl(var(--background))" />
            <circle cx="43" cy="42" r="2" fill="hsl(var(--foreground))" />
            <circle cx="57" cy="42" r="2" fill="hsl(var(--foreground))" />
            <path d="M 45 65 Q 50 65 55 65" stroke="hsl(var(--foreground))" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <line x1="50" y1="25" x2="50" y2="15" stroke="hsl(var(--primary) / 0.7)" strokeWidth="2" />
            <circle cx="50" cy="12" r="3" fill="hsl(var(--accent))" />
        </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("mascot", className)}
      {...props}
    >
      <defs>
        <style>
          {`
            .idle-float {
              animation: float 3s ease-in-out infinite;
            }
            @keyframes float {
              0% { transform: translateY(-2px); }
              50% { transform: translateY(2px); }
              100% { transform: translateY(-2px); }
            }
          `}
        </style>
      </defs>
       <g style={{ transform: getBodyTransform(), transition: 'transform 0.3s ease-in-out' }} className={state === 'idle' ? 'idle-float' : ''}>
        {/* Shadow */}
        <ellipse cx="50" cy="90" rx="25" ry="4" fill="hsl(var(--primary) / 0.2)" />

        {/* Body */}
        <rect x="30" y="30" width="40" height="40" rx="15" fill="hsl(var(--primary))" />
        <rect x="35" y="25" width="30" height="5" rx="2.5" fill="hsl(var(--primary) / 0.7)" />

        {/* Screen */}
        <rect x="35" y="35" width="30" height="20" rx="5" fill="hsl(var(--background))" />
        
        {/* Eyes */}
        <circle cx="43" cy={getEyeY()} r="2" fill="hsl(var(--foreground))" style={{ transition: 'cy 0.3s ease-in-out' }} />
        <circle cx="57" cy={getEyeY()} r="2" fill="hsl(var(--foreground))" style={{ transition: 'cy 0.3s ease-in-out' }} />
        
        {/* Mouth */}
        <path d={getMouthPath()} stroke="hsl(var(--foreground))" strokeWidth="1.5" fill="none" strokeLinecap="round" style={{ transition: 'd 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55)' }} />

        {/* Antenna */}
        <g style={{ transform: `rotate(${getAntennaRotation()}deg)`, transformOrigin: 'bottom center', transition: 'transform 0.3s ease-in-out' }}>
            <line x1="50" y1="25" x2="50" y2="15" stroke="hsl(var(--primary) / 0.7)" strokeWidth="2" />
            <circle cx="50" cy="12" r="3" fill="hsl(var(--accent))" />
        </g>
      </g>
    </svg>
  );
}
