import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "brand" | "outline";
};

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide uppercase",
        variant === "default" &&
          "bg-foreground/5 text-foreground-muted ring-1 ring-inset ring-border",
        variant === "brand" &&
          "bg-accent/12 text-accent ring-1 ring-inset ring-accent/40",
        variant === "outline" &&
          "text-foreground ring-1 ring-inset ring-border-strong",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
