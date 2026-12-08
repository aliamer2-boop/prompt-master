import { CallForm } from "@/components/CallForm";
import { dublinNow } from "@/lib/format";

export default function LogPage() {
  return (
    <>
      <div className="page-head"><h1>Log a call</h1></div>
      <CallForm defaults={dublinNow()} />
    </>
  );
}
