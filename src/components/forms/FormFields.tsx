import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const labelClass = "block text-[11px] tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5";
const errorClass = "mt-1.5 text-xs text-destructive";

interface FieldBase {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
}

type TextFieldProps = FieldBase & Omit<InputHTMLAttributes<HTMLInputElement>, "id">;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ id, label, error, required, className, ...props }, ref) => {
    const errId = `${id}-error`;
    return (
      <div>
        <label htmlFor={id} className={labelClass}>
          {label}
          {required && <span className="text-destructive"> *</span>}
        </label>
        <Input
          id={id}
          ref={ref}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          className={cn(
            "bg-background border-border focus:border-primary rounded-lg h-12 text-base md:text-sm placeholder:text-muted-foreground/60",
            error && "border-destructive focus:border-destructive",
            className
          )}
          {...props}
        />
        {error && (
          <p id={errId} role="alert" className={errorClass}>
            {error}
          </p>
        )}
      </div>
    );
  }
);
TextField.displayName = "TextField";

type TextAreaFieldProps = FieldBase & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">;

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ id, label, error, required, className, ...props }, ref) => {
    const errId = `${id}-error`;
    return (
      <div>
        <label htmlFor={id} className={labelClass}>
          {label}
          {required && <span className="text-destructive"> *</span>}
        </label>
        <textarea
          id={id}
          ref={ref}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          className={cn(
            "w-full rounded-lg border bg-background px-3 py-3 text-base md:text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/30 resize-none",
            error ? "border-destructive focus:border-destructive" : "border-border focus:border-primary",
            className
          )}
          {...props}
        />
        {error && (
          <p id={errId} role="alert" className={errorClass}>
            {error}
          </p>
        )}
      </div>
    );
  }
);
TextAreaField.displayName = "TextAreaField";
