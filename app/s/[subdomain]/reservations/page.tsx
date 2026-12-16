import Link from "next/link";
import { Suspense } from "react";
import { getReservations } from "@/lib/dal/reservations";
import { ReservationForm } from "./reservation-form";
import { deleteReservation } from "./actions";

export default function ReservationsPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold">Reservas</h1>
      <ReservationForm />
      <Suspense fallback={<p>Cargando reservas...</p>}>
        <ReservationList />
      </Suspense>
    </div>
  );
}

async function ReservationList() {
  const reservations = await getReservations();

  if (!reservations || reservations.length === 0) {
    return <p className="text-gray-500">No hay reservas disponibles.</p>;
  }

  return (
    <ul>
      {reservations.map((res) => (
        <li key={res.documentId} className="border-b py-2">
          <div>
            <p>
              <strong>Nombre:</strong>{" "}
              <Link
                href={`/reservations/${res.documentId}`}
                className="text-primary underline hover:text-primary/80"
              >
                {res.name}
              </Link>
            </p>
            <p>
              <strong>Personas:</strong> {res.persons}
            </p>
            <p>
              <strong>Fecha:</strong> {new Date(res.date).toLocaleString("es")}
            </p>
          </div>
          <form action={deleteReservation} className="mt-2">
            <input type="hidden" name="documentId" value={res.documentId} />
            <button
              type="submit"
              aria-label={`Eliminar reserva de ${res.name}`}
              className="rounded bg-destructive px-3 py-1 text-white hover:bg-destructive/90"
            >
              Borrar
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
