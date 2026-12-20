import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ElementType;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "text-muted-foreground mx-auto flex max-w-sm flex-col items-center justify-center gap-3 px-6 py-12 text-center",
        className
      )}
    >
      {Icon && (
        <span className="bg-accent text-accent-foreground flex h-12 w-12 items-center justify-center rounded-full">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      {title && (
        <p className="text-foreground text-base font-medium">{title}</p>
      )}
      {description && (
        <p className="text-muted-foreground text-sm leading-6">{description}</p>
      )}
      {children}
    </div>
  );
}
