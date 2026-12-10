import React from "react";

export interface SkeletonProps {
  className?: string;
  variant?: "text" | "rectangular" | "circular";
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = "",
  variant = "rectangular",
  width,
  height,
}) => {
  const baseStyles = "bg-warm animate-pulse";
  const variants = {
    text: "rounded h-4 w-full",
    rectangular: "rounded-xl",
    circular: "rounded-full",
  };

  const style: React.CSSProperties = {
    width: width !== undefined ? width : undefined,
    height: height !== undefined ? height : undefined,
  };

  return <div className={`${baseStyles} ${variants[variant]} ${className}`} style={style} />;
};

export const LoadingSpinner: React.FC<{ size?: "sm" | "md" | "lg"; className?: string }> = ({
  size = "md",
  className = "",
}) => {
  const sizes = {
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-10 h-10 border-3",
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`${sizes[size]} border-forest/20 border-t-forest rounded-full animate-spin`}
        role="status"
        aria-label="Loading"
      />
    </div>
  );
};
