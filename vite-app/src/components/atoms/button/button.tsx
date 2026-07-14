import { Button as BaseUIButton } from "@base-ui/react/button";
import { ComponentProps, forwardRef } from "react";

export interface ButtonProps extends Omit<
  ComponentProps<typeof BaseUIButton>,
  "className" | "ref"
> {
  variant?: "primary" | "secondary" | "ghost";
  fullWidth?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "border-emerald-950 bg-emerald-950 text-white shadow-md hover:border-emerald-900 hover:bg-emerald-900 active:bg-emerald-950",
  secondary:
    "border-stone-300 bg-white text-emerald-950 shadow-sm hover:border-emerald-700 hover:bg-emerald-50 active:bg-emerald-100",
  ghost:
    "border-transparent bg-transparent text-emerald-900 hover:bg-emerald-50 active:bg-emerald-100",
};

const Button = forwardRef<HTMLElement, ButtonProps>(
  ({ children, variant = "primary", fullWidth = false, ...rest }, ref) => {
    return (
      <BaseUIButton
        ref={ref}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border px-5 py-3 text-base font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55 ${
          fullWidth ? "w-full" : "w-auto"
        } ${variantClasses[variant]}`}
        {...rest}
      >
        {children}
      </BaseUIButton>
    );
  },
);

Button.displayName = "Button";

export default Button;
