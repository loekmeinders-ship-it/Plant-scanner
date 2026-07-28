function LeafMark({ className }: { className?: string }): React.ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 21c0-6-4-8-8-9 1 5 3 8 8 9Zm0 0c0-7 4-10 8-12-1 6-3 10-8 12Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  size = "md",
}: {
  size?: "sm" | "md";
}): React.ReactElement {
  const iconSize = size === "sm" ? "h-5 w-5" : "h-7 w-7";
  const textSize = size === "sm" ? "text-base" : "text-2xl";

  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex items-center justify-center rounded-full bg-primary-600 p-1.5 text-white">
        <LeafMark className={iconSize} />
      </span>
      <span className={`${textSize} font-semibold text-primary-700`}>
        Plant-Identify
      </span>
    </span>
  );
}
