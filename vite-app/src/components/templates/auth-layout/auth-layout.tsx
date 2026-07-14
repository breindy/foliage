import { ComponentProps, forwardRef } from "react";

export type AuthLayoutProps = Omit<ComponentProps<"main">, "className">;

const AuthLayout = forwardRef<HTMLElement, AuthLayoutProps>(
  ({ children, ...rest }, ref) => {
    return (
      <main
        ref={ref}
        className="relative isolate flex min-h-[calc(100dvh-4rem)] w-full items-center justify-center overflow-hidden bg-linear-to-br from-stone-50 via-white to-emerald-50 px-4 py-6 sm:px-6 sm:py-10"
        {...rest}
      >
        <div
          aria-hidden="true"
          className="absolute -left-28 top-1/3 size-80 rounded-full bg-lime-100/70 blur-3xl sm:size-112"
        />
        <div
          aria-hidden="true"
          className="absolute -right-32 bottom-1/4 size-96 rounded-full bg-emerald-100/60 blur-3xl sm:size-128"
        />
        <div className="relative z-10 w-full max-w-3xl">{children}</div>
      </main>
    );
  },
);

AuthLayout.displayName = "AuthLayout";

export default AuthLayout;
