import { cn } from "@/utils/string";

export default function DropdownButton({
  children,
  onClick,
  className,
  ...props
}: React.DetailedHTMLProps<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  HTMLButtonElement
>) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center justify-between lg:justify-normal gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium select-none",
        "bg-white dark:bg-zinc-900 text-gray-700 dark:text-zinc-200",
        "border border-gray-200 dark:border-zinc-800 shadow-xs",
        "transition duration-150 ease-out",
        "hover:bg-gray-50 dark:hover:bg-zinc-800/80 hover:border-gray-300 dark:hover:border-zinc-700",
        // "active:scale-[0.98]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40",
        className
      )}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}
