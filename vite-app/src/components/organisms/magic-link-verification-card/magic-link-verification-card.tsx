import {
  ExclamationTriangleIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { ComponentProps, forwardRef } from "react";
import { Link } from "react-router-dom";
import Button from "components/atoms/button";

export type MagicLinkVerificationStatus =
  "ready" | "verifying" | "missing" | "rejected" | "unavailable";

export interface MagicLinkVerificationCardProps extends Omit<
  ComponentProps<"section">,
  "children" | "className"
> {
  status: MagicLinkVerificationStatus;
  onContinue: () => void;
}

const statusContent: Record<
  Exclude<MagicLinkVerificationStatus, "ready" | "verifying">,
  { heading: string; description: string }
> = {
  missing: {
    heading: "This sign-in link is incomplete",
    description:
      "Request a new secure link from the browser where you want to sign in.",
  },
  rejected: {
    heading: "This sign-in link can’t be used",
    description:
      "It may be invalid, expired, already used, or opened in a different browser. Request a new link on this device.",
  },
  unavailable: {
    heading: "We couldn’t verify this link",
    description:
      "For your security, this link won’t be retried. Request a new secure link and try again.",
  },
};

const MagicLinkVerificationCard = forwardRef<
  HTMLElement,
  MagicLinkVerificationCardProps
>(({ status, onContinue, ...rest }, ref) => {
  const isReady = status === "ready";
  const isVerifying = status === "verifying";
  const content = isReady || isVerifying ? null : statusContent[status];

  return (
    <section
      ref={ref}
      aria-busy={isVerifying}
      aria-labelledby="magic-link-verification-heading"
      className="rounded-2xl border border-stone-200 bg-white px-6 py-10 text-center shadow-xl shadow-emerald-950/10 sm:px-12 sm:py-14"
      {...rest}
    >
      <span
        className={`mx-auto flex size-20 items-center justify-center rounded-full ${
          isReady || isVerifying
            ? "bg-emerald-100 text-emerald-800"
            : "bg-amber-100 text-amber-800"
        }`}
      >
        {isReady ? (
          <ShieldCheckIcon aria-hidden="true" className="size-10" />
        ) : isVerifying ? (
          <span
            aria-hidden="true"
            className="size-10 animate-spin rounded-full border-4 border-emerald-800/25 border-t-emerald-800 motion-reduce:animate-none"
          />
        ) : (
          <ExclamationTriangleIcon aria-hidden="true" className="size-10" />
        )}
      </span>

      <h1
        id="magic-link-verification-heading"
        className="mt-6 text-3xl font-black tracking-tight text-emerald-950 sm:text-4xl"
      >
        {isReady
          ? "Your secure sign-in link is ready"
          : isVerifying
            ? "Verifying your secure sign-in link…"
            : content?.heading}
      </h1>

      <p
        role={isVerifying ? "status" : isReady ? undefined : "alert"}
        className="mx-auto mt-4 max-w-xl text-base leading-7 text-stone-600"
      >
        {isReady
          ? "Continue to securely sign in on this browser."
          : isVerifying
            ? "Please wait while we securely sign you in."
            : content?.description}
      </p>

      {isReady ? (
        <div className="mt-8">
          <Button type="button" onClick={onContinue}>
            Continue signing in
          </Button>
        </div>
      ) : isVerifying ? null : (
        <Link
          to="/sign-in"
          replace
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-lg bg-emerald-950 px-5 py-3 text-base font-bold text-white shadow-md transition hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
        >
          Request a new secure link
        </Link>
      )}
    </section>
  );
});

MagicLinkVerificationCard.displayName = "MagicLinkVerificationCard";

export default MagicLinkVerificationCard;
