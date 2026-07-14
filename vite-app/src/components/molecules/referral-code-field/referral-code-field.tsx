import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { ComponentProps, forwardRef } from "react";
import type {
  FieldError as HookFormFieldError,
  UseFormRegisterReturn,
} from "react-hook-form";
import FormField from "components/molecules/form-field";

export interface ReferralCodeFieldProps extends Omit<
  ComponentProps<typeof Collapsible.Root>,
  "className"
> {
  registration: UseFormRegisterReturn;
  error?: HookFormFieldError;
  onExpanded?: () => void;
}

const ReferralCodeField = forwardRef<HTMLDivElement, ReferralCodeFieldProps>(
  (
    { registration, error, onExpanded, disabled, onOpenChange, ...rest },
    ref,
  ) => {
    return (
      <Collapsible.Root
        ref={ref}
        disabled={disabled}
        className="border-y border-stone-200"
        onOpenChange={(open, eventDetails) => {
          onOpenChange?.(open, eventDetails);

          if (open && onExpanded) {
            requestAnimationFrame(onExpanded);
          }
        }}
        {...rest}
      >
        <Collapsible.Trigger
          type="button"
          className="group flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-bold text-emerald-950 outline-none transition hover:text-emerald-700 focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 sm:text-base"
        >
          <span>Referral code</span>
          <ChevronDownIcon
            aria-hidden="true"
            className="size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none group-data-[panel-open]:rotate-180"
          />
        </Collapsible.Trigger>
        <Collapsible.Panel
          keepMounted
          className="h-[var(--collapsible-panel-height)] overflow-hidden opacity-100 transition-[height,opacity] duration-200 ease-out data-[closed]:h-0 data-[closed]:opacity-0 motion-reduce:transition-none"
        >
          <div className="pb-5 pt-1">
            <FormField
              label="Referral code"
              labelVisibility="screen-reader-only"
              registration={registration}
              error={error}
              disabled={disabled}
              type="text"
              autoComplete="off"
              placeholder="Enter code (optional)"
              spellCheck={false}
            />
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    );
  },
);

ReferralCodeField.displayName = "ReferralCodeField";

export default ReferralCodeField;
