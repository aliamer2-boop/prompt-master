import { notFound } from "next/navigation";
import Link from "next/link";
import { CallForm } from "@/components/CallForm";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteCallAction } from "@/app/actions";
import { getCall } from "@/lib/calls";
import { dublinNow } from "@/lib/format";

export default async function EditCallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const call = await getCall(Number(id));
  if (!call) notFound();
  return (
    <>
      <div className="page-head">
        <h1>Edit call</h1>
        <Link href="/calls" className="btn sm ghost">Back</Link>
      </div>
      <CallForm call={call} defaults={dublinNow()} />
      <form action={deleteCallAction} style={{ marginTop: 24 }}>
        <input type="hidden" name="id" value={call.id} />
        <ConfirmButton message="Delete this call for good?">Delete call</ConfirmButton>
      </form>
    </>
  );
}
