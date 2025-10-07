
'use client';

import { Badge as BadgeType } from '@/lib/badges';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { cn } from '@/lib/utils';

interface BadgeCardProps {
  badge: BadgeType;
  isUnlocked: boolean;
}

export function BadgeCard({ badge, isUnlocked }: BadgeCardProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card
            className={cn(
              'flex flex-col items-center justify-center text-center p-4 transition-all duration-300',
              isUnlocked ? 'bg-card shadow-lg' : 'bg-muted/50 shadow-inner'
            )}
          >
            <div
              className={cn(
                'flex h-16 w-16 items-center justify-center rounded-full mb-3',
                isUnlocked ? 'bg-primary/10' : 'bg-muted'
              )}
            >
              <badge.Icon
                className={cn(
                  'h-8 w-8',
                  isUnlocked ? badge.color : 'text-muted-foreground'
                )}
              />
            </div>
            <CardTitle
              className={cn(
                'text-sm font-semibold',
                !isUnlocked && 'text-muted-foreground'
              )}
            >
              {badge.name}
            </CardTitle>
          </Card>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-semibold">{badge.name}</p>
          <p className="text-sm text-muted-foreground">{badge.description}</p>
          {!isUnlocked && <p className="text-xs text-center font-bold text-destructive mt-1">(Verrouillé)</p>}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
