import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  variant?: "default" | "success" | "warning" | "destructive";
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  variant = "default",
  className,
}: StatCardProps) {
  const variantStyles = {
    default: "border-[#2a302c]",
    success: "border-[#7ec87a]/30",
    warning: "border-[#f0a060]/30",
    destructive: "border-[#e05c5c]/30",
  };

  return (
    <div
      className={cn(
        "rounded-lg border bg-[#141816] p-4",
        variantStyles[variant],
        className
      )}
    >
      <p className="text-sm font-medium text-zinc-400">{title}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
      {subtitle && (
        <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
      )}
    </div>
  );
}
