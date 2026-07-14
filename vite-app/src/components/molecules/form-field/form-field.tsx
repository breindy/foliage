import { Field } from "@base-ui/react/field";
import { Input } from "@base-ui/react/input";
import { ComponentProps, forwardRef, ReactNode, useCallback } from "react";
import type {
  FieldError as HookFormFieldError,
  UseFormRegisterReturn,
} from "react-hook-form";

type BaseInputProps = Omit<
  ComponentProps<typeof Input>,
  | "className"
  | "defaultValue"
  | "name"
  | "onBlur"
  | "onChange"
  | "ref"
  | "value"
>;

export interface FormFieldProps extends BaseInputProps {
  label: string;
  labelVisibility?: "visible" | "screen-reader-only";
  registration: UseFormRegisterReturn;
  description?: ReactNode;
  error?: HookFormFieldError;
}

const FormField = forwardRef<HTMLElement, FormFieldProps>(
  (
    {
      label,
      labelVisibility = "visible",
      registration,
      description,
      error,
      disabled,
      ...inputProps
    },
    forwardedRef,
  ) => {
    const { ref: registrationRef, ...registrationProps } = registration;

    const setInputRef = useCallback(
      (node: HTMLElement | null) => {
        registrationRef(node);

        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef, registrationRef],
    );

    return (
      <Field.Root
        name={registration.name}
        invalid={Boolean(error)}
        disabled={disabled}
        className="flex flex-col gap-2"
      >
        <Field.Label
          className={
            labelVisibility === "screen-reader-only"
              ? "sr-only"
              : "text-sm font-bold text-emerald-950 sm:text-base"
          }
        >
          {label}
        </Field.Label>
        <Input
          ref={setInputRef}
          className="w-full rounded-lg border border-stone-300 bg-stone-50 px-4 py-3.5 text-base text-emerald-950 shadow-sm outline-none transition placeholder:text-stone-500 hover:border-stone-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 data-[invalid]:border-red-700 data-[invalid]:focus:ring-red-700/20 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:opacity-60 sm:px-5 sm:py-4 sm:text-lg"
          disabled={disabled}
          {...registrationProps}
          {...inputProps}
        />
        {description ? (
          <Field.Description className="text-sm text-stone-600">
            {description}
          </Field.Description>
        ) : null}
        {error ? (
          <Field.Error match className="text-sm font-medium text-red-700">
            {error.message}
          </Field.Error>
        ) : null}
      </Field.Root>
    );
  },
);

FormField.displayName = "FormField";

export default FormField;
