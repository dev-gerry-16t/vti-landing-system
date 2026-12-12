import { cva } from "class-variance-authority";

export const ctaVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-display text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]",
  {
    variants: {
      variant: {
        accent: "bg-accent text-accent-foreground hover:bg-accent-hover",
        outline: "border border-primary text-primary hover:bg-primary hover:text-primary-foreground",
        white: "bg-background text-primary hover:bg-mist",
      },
      size: {
        default: "",
        lg: "min-h-14 px-8 text-base",
      },
    },
    defaultVariants: { variant: "accent", size: "default" },
  },
);
