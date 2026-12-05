type StatProps = {
  label: string;
  value: string;
  tone?: "default" | "in" | "out";
  size?: "md" | "lg";
};

const toneClass = {
  default: "text-zinc-800",
  in: "text-emerald-700",
  out: "text-rose-700",
};

export function Stat({ label, value, tone = "default", size = "md" }: StatProps) {
  const valueSize = size === "lg" ? "text-4xl sm:text-5xl" : "text-2xl";

  return (
    <div>
      <p className="text-sm font-medium text-zinc-500">{label}</p>
      <p className={`mt-1 font-semibold tracking-tight ${valueSize} ${toneClass[tone]}`}>
        {value}
      </p>
    </div>
  );
}
