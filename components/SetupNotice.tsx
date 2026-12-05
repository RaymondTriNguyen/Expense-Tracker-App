import { Card } from "@/components/Card";

export function SetupNotice({ message }: { message: string }) {
  return (
    <Card className="border-amber-200 bg-amber-50/70">
      <p className="text-sm font-medium text-zinc-800">Database setup required</p>
      <p className="mt-1 text-sm text-zinc-600">{message}</p>
    </Card>
  );
}
