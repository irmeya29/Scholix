import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

type MascotState = "idle" | "happy" | "thinking" | "sad";

interface MascotProps extends SVGProps<SVGSVGElement> {
  state?: MascotState;
}

export function Mascot({ state = "idle", className, ...props }: MascotProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("mascot", `mascot--${state}`, className)}
      {...props}
    >
      <defs>
        <style>
          {`
            .mascot {
              --eye-y: 42;
              --mouth-d: M 45 65 Q 50 65 55 65;
              --antenna-rotation: 0deg;
              --body-x: 0;
              --body-y: 0;
              transition: all 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55);
            }
            .mascot--happy {
              --mouth-d: M 42 63 Q 50 72 58 63;
              --body-y: -2px;
            }
            .mascot--sad {
              --mouth-d: M 42 68 Q 50 60 58 68;
              --eye-y: 45;
            }
            .mascot--thinking {
              --antenna-rotation: 15deg;
              --body-x: 3px;
            }
            .mascot__body {
              transform: translate(var(--body-x), var(--body-y));
              transition: transform 0.3s ease-in-out;
            }
            .mascot__antenna {
              transform-origin: bottom center;
              transform: rotate(var(--antenna-rotation));
              transition: transform 0.3s ease-in-out;
            }
            .mascot__mouth {
              transition: all 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55);
            }
             .idle-float {
              animation: float 3s ease-in-out infinite;
            }
            @keyframes float {
              0% { transform: translate(var(--body-x), -2px); }
              50% { transform: translate(var(--body-x), 2px); }
              100% { transform: translate(var(--body-x), -2px); }
            }
          `}
        </style>
      </defs>
      <g className="mascot__body idle-float">
        {/* Shadow */}
        <ellipse cx="50" cy="90" rx="25" ry="4" fill="hsl(var(--primary) / 0.2)" />

        {/* Body */}
        <rect x="30" y="30" width="40" height="40" rx="15" fill="hsl(var(--primary))" />
        <rect x="35" y="25" width="30" height="5" rx="2.5" fill="hsl(var(--primary) / 0.7)" />

        {/* Screen */}
        <rect x="35" y="35" width="30" height="20" rx="5" fill="hsl(var(--background))" />
        
        {/* Eyes */}
        <circle cx="43" cy="var(--eye-y)" r="2" fill="hsl(var(--foreground))" />
        <circle cx="57" cy="var(--eye-y)" r="2" fill="hsl(var(--foreground))" />
        
        {/* Mouth */}
        <path d="var(--mouth-d)" className="mascot__mouth" stroke="hsl(var(--foreground))" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* Antenna */}
        <g className="mascot__antenna">
            <line x1="50" y1="25" x2="50" y2="15" stroke="hsl(var(--primary) / 0.7)" strokeWidth="2" />
            <circle cx="50" cy="12" r="3" fill="hsl(var(--accent))" />
        </g>
      </g>
    </svg>
  );
}
