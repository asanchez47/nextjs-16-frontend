"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updateReservation, type FormState } from "./actions";


export function EditReservationForm({
  documentId,
  fields,
}: {
  documentId: string;
  fields: NonNullable<FormState["fields"]>;
}) {
  const [state, formAction, isPending] = useActionState(updateReservation, {
    ok: true,
    message: "",
    fields,
  });

  return (
    <form action={formAction} className="mt-6 flex max-w-sm flex-col gap-3">
      <input type="hidden" name="documentId" value={documentId} />

      <label htmlFor="name">Nombre:</label>
      <input
        id="name"
        name="name"
        type="text"
        required
        defaultValue={state.fields?.name}
        className="rounded-md border px-2 py-1"
      />

      <label htmlFor="persons">Número de personas:</label>
      <input
        id="persons"
        name="persons"
        type="number"
        min="1"
        required
        defaultValue={state.fields?.persons}
        className="rounded-md border px-2 py-1"
      />

      <label htmlFor="date">Fecha:</label>
      <input
        id="date"
        name="date"
        type="datetime-local"
        required
        defaultValue={state.fields?.date}
        className="rounded-md border px-2 py-1"
      />

      {state.message && (
        <p aria-live="polite" className={state.ok ? "text-green-600" : "text-red-600"}>
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-3 rounded bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {isPending ? "Guardando..." : "Guardar cambios"}
      </button>

      <Link href="/reservations" className="text-center text-sm underline">
        Cancelar
      </Link>
    </form>
  );
}