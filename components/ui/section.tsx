import { cn } from "@/lib/utils";

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  surface?: "dark" | "darker" | "light";
};

const surfaceMap = {
  dark: "bg-ink-900 text-foreground",
  darker: "bg-background text-foreground",
  light: "bg-surface text-foreground",
} as const;

export function Section({
  className,
  surface = "darker",
  children,
  ...props
}: SectionProps) {
  return (
    <section
      data-newebd-surface={surface === "light" ? "light" : undefined}
      className={cn(
        "relative py-20 sm:py-28 lg:py-32",
        surfaceMap[surface],
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
