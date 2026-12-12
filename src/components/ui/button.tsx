import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-3xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all outline-none select-none cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/40 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-[#cdffad] active:bg-[#c5edab]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[#dce1d9]",
        outline:
          "border-[#0e0f0c] bg-card text-foreground hover:bg-secondary",
        ghost: "hover:bg-secondary text-foreground",
        destructive:
          "bg-[#d03238] text-white hover:bg-[#a72027]",
        dark: "bg-[#0e0f0c] text-[#9fe870] hover:bg-[#1f211c]",
        link: "text-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 gap-2 px-5 py-2.5 text-sm",
        sm: "min-h-9 gap-1.5 px-4 py-1.5 text-xs",
        lg: "min-h-12 gap-2 px-6 py-3 text-base",
        icon: "size-11 rounded-full",
        "icon-sm": "size-9 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
