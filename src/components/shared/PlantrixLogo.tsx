import { cn } from "@/lib/utils";

interface PlantrixLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-7 w-7 rounded-lg",
  md: "h-8 w-8 rounded-lg",
  lg: "h-9 w-9 rounded-xl",
} as const;

const iconSizes = {
  sm: "h-4 w-4",
  md: "h-4.5 w-4.5",
  lg: "h-5 w-5",
} as const;

export function PlantrixLogo({ className, size = "sm" }: PlantrixLogoProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center shrink-0 bg-gradient-to-br from-violet-600 to-indigo-600 shadow-md shadow-violet-900/30",
        sizeClasses[size],
        className,
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSizes[size]}
      >
        <path
          d="M6.5 18.5V6.5C6.5 5.67157 7.17157 5 8 5H13C15.7614 5 18 7.23858 18 10C18 12.7614 15.7614 15 13 15H9.5"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="13" cy="10" r="1.6" fill="white" fillOpacity="0.92" />
      </svg>
    </div>
  );
}
