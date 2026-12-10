import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", label, error, hint, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-primary">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3 text-muted flex items-center pointer-events-none">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full bg-white border rounded-lg text-sm text-primary placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest ${
              error ? "border-red-500 focus:ring-red-200 focus:border-red-500" : "border-border"
            } ${leftIcon ? "pl-10" : "pl-3.5"} ${rightIcon ? "pr-10" : "pr-3.5"} py-2.5 ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 text-muted flex items-center">{rightIcon}</div>
          )}
        </div>
        {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
        {hint && !error && <span className="text-xs text-muted">{hint}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";
