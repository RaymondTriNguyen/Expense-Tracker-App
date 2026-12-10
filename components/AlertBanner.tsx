type AlertBannerProps = {
  title?: string;
  messages: string[];
  tone?: "error" | "success" | "warning";
  className?: string;
};

const toneStyles = {
  error: {
    container: "border-rose-200 bg-rose-50 text-rose-900",
    icon: "text-rose-600",
    subtext: "text-rose-800",
  },
  warning: {
    container: "border-amber-200 bg-amber-50 text-amber-950",
    icon: "text-amber-600",
    subtext: "text-amber-900",
  },
  success: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-950",
    icon: "text-emerald-600",
    subtext: "text-emerald-900",
  },
};

export function AlertBanner({
  title,
  messages,
  tone = "error",
  className = "",
}: AlertBannerProps) {
  if (messages.length === 0) {
    return null;
  }

  const styles = toneStyles[tone];
  const heading =
    title ?? (messages.length > 1 ? "Please fix the following" : undefined);

  return (
    <div
      role={tone === "success" ? "status" : "alert"}
      aria-live="polite"
      className={`rounded-xl border px-3.5 py-3 text-sm ${styles.container} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`mt-0.5 h-4 w-4 shrink-0 ${styles.icon}`}
        >
          {tone === "success" ? (
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
              clipRule="evenodd"
            />
          ) : (
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          )}
        </svg>
        <div className="min-w-0 flex-1 space-y-1">
          {heading ? <p className="font-semibold">{heading}</p> : null}
          {messages.length === 1 ? (
            <p className={styles.subtext}>{messages[0]}</p>
          ) : (
            <ul className={`list-disc space-y-0.5 pl-4 ${styles.subtext}`}>
              {messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function fieldInputClass(hasError: boolean): string {
  const base =
    "w-full rounded-xl border px-3 py-2.5 text-zinc-800 outline-none disabled:opacity-60";
  if (hasError) {
    return `${base} border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-200`;
  }
  return `${base} border-zinc-200 bg-zinc-50 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200`;
}
