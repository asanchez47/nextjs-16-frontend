import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getReservation } from "@/lib/dal/reservations";
import { EditReservationForm } from "../edit-reservation-form";

export default function ReservationPage({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold">Editar Reserva</h1>
      <Suspense fallback={<p>Cargando detalles de la reserva...</p>}>
        <ReservationDetails params={params} />
      </Suspense>
    </div>
  );
}

async function ReservationDetails({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  const { documentId } = await params;
  const reservation = await getReservation(documentId);

  if (!reservation) notFound();

  return (
    <EditReservationForm
      // Next conserva el estado del formulario al volver a esta página; una key nueva lo reinicia con los datos actuales
      key={reservation.updatedAt}
      documentId={reservation.documentId}
      fields={{
        name: reservation.name,
        persons: String(reservation.persons),
        date: toDateTimeLocal(reservation.date),
      }}
    />
  );
}

// shortcut: usa la zona horaria del servidor, igual que al guardar; revisar al desplegar
function toDateTimeLocal(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}
