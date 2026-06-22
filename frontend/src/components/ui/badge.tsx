import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-brass/15 text-brass-dark',
        secondary: 'border-transparent bg-muted text-muted-foreground',
        success: 'border-transparent bg-seafoam/15 text-seafoam-dark',
        warning: 'border-transparent bg-coral/15 text-coral-dark',
        outline: 'border-border text-foreground',
        navy: 'border-transparent bg-navy/10 text-navy dark:bg-navy-light/20 dark:text-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
