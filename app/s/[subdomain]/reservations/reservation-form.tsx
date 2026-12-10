"use client";

import { useActionState, useLayoutEffect, useState } from "react";
import { createReservation, type FormState } from "./actions";

const initialState: FormState = { ok: false, message: "" };

export function ReservationForm() {
  const [state, formAction, isPending] = useActionState(
    createReservation,
    initialState,
  );

  const [showMessage, setShowMessage] = useState(false);

  // Next esconde la página al navegar (no la destruye): al esconderla, quitamos el mensaje
  useLayoutEffect(() => () => setShowMessage(false), []);

  return (
    <form
      action={(formData) => {
        setShowMessage(true);
        formAction(formData);
      }}
      className="mt-6 flex max-w-sm flex-col gap-3"
    >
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

      {showMessage && state.message && (
        <p
          aria-live="polite"
          className={state.ok ? "text-green-600" : "text-red-600"}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-3 rounded bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {isPending ? "Guardando..." : "Crear Reserva"}
      </button>
    </form>
  );
}
