import {
  ArrowRightIcon,
  ArrowLeftEndOnRectangleIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";
import { ComponentProps, forwardRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  getMagicLinkErrorMessage,
  type RequestMagicLink,
} from "app/auth/request-magic-link";
import Button from "components/atoms/button";
import FormField from "components/molecules/form-field";
import ReferralCodeField from "components/molecules/referral-code-field";
import { useCountdown } from "hooks/useCountdown";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REFERRAL_PATTERN = /^[a-zA-Z0-9_-]+$/;

export interface MagicLinkFormValues {
  email: string;
  referralCode: string;
}

interface MagicLinkSuccess {
  email: string;
  expiresAt: string;
}

interface MagicLinkCountdownProps {
  expiresAt: string;
}

function MagicLinkCountdown({ expiresAt }: MagicLinkCountdownProps) {
  const countdown = useCountdown(expiresAt);
  const formattedCountdown = `${String(countdown.minutes).padStart(
    2,
    "0",
  )}:${String(countdown.seconds).padStart(2, "0")}`;
  const timerLabel = countdown.isExpired
    ? "Magic link has expired"
    : `Magic link expires in ${countdown.minutes} minutes and ${countdown.seconds} seconds`;

  return (
    <div
      className={`mt-6 rounded-xl border px-6 py-4 text-center ${countdown.isExpired ? "border-red-200 bg-red-50" : "border-emerald-200 bg-emerald-50"}`}
    >
      {countdown.isExpired ? (
        <p role="status" className="text-sm font-bold text-red-950">
          This link has expired
        </p>
      ) : (
        <p className="text-sm font-semibold text-emerald-900">
          Link expires in
        </p>
      )}
      <time
        role="timer"
        aria-label={timerLabel}
        aria-live="off"
        dateTime={`PT${countdown.totalSeconds}S`}
        className={`mt-1 block text-3xl font-black tracking-tight tabular-nums ${countdown.isExpired ? "text-red-950" : "text-emerald-950"}`}
      >
        {formattedCountdown}
      </time>
    </div>
  );
}

export interface MagicLinkCardProps extends Omit<
  ComponentProps<"section">,
  "children" | "className"
> {
  onRequestMagicLink: RequestMagicLink;
  heading?: string;
  description?: string;
  submitLabel?: string;
}

const MagicLinkCard = forwardRef<HTMLElement, MagicLinkCardProps>(
  (
    {
      onRequestMagicLink,
      heading = "Welcome to Foliage",
      description = "We’ll send you a secure sign-in link. If you’re new to Foliage, we’ll create your account automatically.",
      submitLabel = "Send secure link",
      ...rest
    },
    ref,
  ) => {
    const [isReferralOpen, setIsReferralOpen] = useState(false);
    const [magicLinkSuccess, setMagicLinkSuccess] =
      useState<MagicLinkSuccess | null>(null);
    const {
      clearErrors,
      formState: { errors, isSubmitting },
      handleSubmit,
      register,
      reset,
      setError,
      setFocus,
    } = useForm<MagicLinkFormValues>({
      defaultValues: { email: "", referralCode: "" },
      mode: "onSubmit",
      reValidateMode: "onChange",
      shouldFocusError: true,
      shouldUnregister: false,
    });

    const emailRegistration = register("email", {
      required: "Enter your email address.",
      pattern: {
        value: EMAIL_PATTERN,
        message: "Enter a valid email address.",
      },
      setValueAs: (value: string) => value.trim(),
    });

    const referralRegistration = register("referralCode", {
      maxLength: {
        value: 64,
        message: "Referral codes must be 64 characters or fewer.",
      },
      validate: (value) =>
        value.length === 0 ||
        REFERRAL_PATTERN.test(value) ||
        "Use only letters, numbers, hyphens, and underscores.",
      setValueAs: (value: string) => value.trim(),
    });

    const submitMagicLink = handleSubmit(
      async (values) => {
        clearErrors("root.server");

        const email = values.email.trim();
        const referralCode = values.referralCode.trim();

        try {
          const result = await onRequestMagicLink({
            email,
            ...(referralCode ? { fundingCode: referralCode } : {}),
          });
          setMagicLinkSuccess({ email, expiresAt: result.expiresAt });
        } catch (error) {
          setError("root.server", {
            type: "server",
            message: getMagicLinkErrorMessage(error),
          });
        }
      },
      (validationErrors) => {
        if (validationErrors.referralCode) {
          setIsReferralOpen(true);
          requestAnimationFrame(() => setFocus("referralCode"));
        }
      },
    );

    const startOver = () => {
      setMagicLinkSuccess(null);
      setIsReferralOpen(false);
      reset();
      requestAnimationFrame(() => setFocus("email"));
    };

    return (
      <section
        ref={ref}
        aria-labelledby="magic-link-heading"
        className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl shadow-emerald-950/10"
        {...rest}
      >
        <div className="relative h-48 overflow-hidden sm:h-60">
          <img
            src="/sign-up-foliage.webp"
            alt=""
            width="1600"
            height="640"
            className="size-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-white via-white/80 to-transparent"
          />
        </div>

        <div className="relative -mt-14 px-5 pb-7 sm:-mt-16 sm:px-10 sm:pb-10 lg:px-12">
          <h1
            id="magic-link-heading"
            className={`max-w-2xl text-3xl leading-[1.05] font-black tracking-tight text-emerald-950 sm:text-5xl ${
              magicLinkSuccess ? "mx-auto text-center" : ""
            }`}
          >
            {magicLinkSuccess ? "Check your email" : heading}
          </h1>

          {magicLinkSuccess ? null : (
            <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
              {description}
            </p>
          )}

          {magicLinkSuccess ? (
            <div className="mt-9 flex flex-col items-center border-t border-stone-200 pt-8 text-center">
              <span className="flex size-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                <EnvelopeIcon aria-hidden="true" className="size-18" />
              </span>
              <p
                role="status"
                className="mt-5 max-w-xl text-center text-base leading-7 text-stone-600"
              >
                We sent a secure sign-in link to{" "}
                <strong className="font-semibold text-stone-800">
                  {magicLinkSuccess.email}
                </strong>
                . If you requested more than one link, use the newest email.
              </p>

              <MagicLinkCountdown
                key={magicLinkSuccess.expiresAt}
                expiresAt={magicLinkSuccess.expiresAt}
              />

              <div className="mt-7">
                <Button type="button" variant="secondary" onClick={startOver}>
                  <ArrowLeftEndOnRectangleIcon aria-hidden="true" className="size-5" />
                  Use a different email
                </Button>
              </div>
            </div>
          ) : (
            <form
              noValidate
              aria-busy={isSubmitting}
              aria-label="Continue with Foliage"
              className="mt-7 sm:mt-8"
              onSubmit={submitMagicLink}
            >
              <FormField
                label="Email address"
                registration={emailRegistration}
                error={errors.email}
                disabled={isSubmitting}
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="Enter your email"
                spellCheck={false}
              />

              <div className="mt-7">
                <ReferralCodeField
                  open={isReferralOpen}
                  registration={referralRegistration}
                  error={errors.referralCode}
                  disabled={isSubmitting}
                  onExpanded={() => setFocus("referralCode")}
                  onOpenChange={setIsReferralOpen}
                />
              </div>

              {errors.root?.server?.message ? (
                <div
                  role="alert"
                  className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {errors.root.server.message}
                </div>
              ) : null}

              <div className="mt-7">
                <Button type="submit" fullWidth disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
                      />
                      Sending secure link…
                    </>
                  ) : (
                    <>
                      {submitLabel}
                      <ArrowRightIcon aria-hidden="true" className="size-5" />
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-8 border-t border-stone-200 pt-7 text-center">
                <p className="text-sm leading-6 text-stone-600">
                  By continuing, you agree to our Terms and Conditions.
                </p>
              </div>
            </form>
          )}
        </div>
      </section>
    );
  },
);

MagicLinkCard.displayName = "MagicLinkCard";

export default MagicLinkCard;
