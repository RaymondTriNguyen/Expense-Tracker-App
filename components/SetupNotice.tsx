import { AlertBanner } from "@/components/AlertBanner";

export function SetupNotice({ message }: { message: string }) {
  return (
    <AlertBanner
      tone="warning"
      title="Database setup required"
      messages={[message]}
    />
  );
}
