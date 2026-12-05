import { Card } from "@/components/Card";

export function PageLoading({ label = "Loading..." }: { label?: string }) {
  return (
    <Card>
      <p className="text-sm text-zinc-500">{label}</p>
    </Card>
  );
}
