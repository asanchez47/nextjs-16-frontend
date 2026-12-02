"use client";

import { useState } from "react";
import { ReservationFilter } from "./reservation-filter";
import { ReservationTable, type Reservation } from "./reservation-table";

export function ReservationsPanel({
  reservations,
}: {
  reservations: Reservation[];
}) {
  const [minPersons, setMinPersons] = useState(2);

  const visibleReservations = reservations.filter(
    (reservation) => reservation.persons > minPersons
  );

  return (
    <div className="mt-4">
      <ReservationFilter value={minPersons} onChange={setMinPersons} />
      <p className="mt-4 text-sm text-gray-600">
        Mostrando {visibleReservations.length} de {reservations.length} reservas
      </p>
      <ReservationTable reservations={visibleReservations} />
    </div>
  );
}