import { Suspense } from "react";
import { notFound } from "next/navigation"
import { getReservation } from "@/lib/strapi";

export default function ReservationPage({
    params,
}: {
    params: Promise<{ documentId: string }>; // This is a promise that resolves to an object containing the documentId
}) {
    return (
        <div className="container mx-auto py-6">
            <h1 className="text-2xl font-bold">Editar Reserva</h1>
            <Suspense fallback={<p>Cargando detalles de la reserva...</p>}>
                <ReservationDetails params={params} />
            </Suspense>
        </div>
    )
}

async function ReservationDetails({
    params,
}: {
    params: Promise<{ documentId: string }>;
}) {
    
    const { documentId } = await params;
    const reservation = await getReservation(documentId);

    if (!reservation) {
        notFound();
    }
    return(
        <div className="mt-4">
            <p><strong>Nombre:</strong> {reservation.name}</p>
            <p><strong>Personas:</strong> {reservation.persons}</p>
            <p><strong>Fecha:</strong> {new Date(reservation.date).toLocaleString()}</p>
        </div>
    )
}
       
