"use client";

import { useState } from "react";

type Reservation = {
  id: number;
  name: string;
  persons: number;
};

type TProps = {
  reservations: Reservation[];
  
};

export function ReservationList({
  reservations,
}: TProps) {
  
  const [minPersons, setMinPersons] = useState(1);

  const visibleReservations = reservations.filter(
    (res) => res.persons > minPersons,
  );

  return (
    <div className="mt-4">
      <label htmlFor="min-persons" className="mr-2">
        Más de cuantas personas:
      </label>
      <input
        id="min-persons"
        type="number"
        min={0}
        value={minPersons}
        onChange={(event) => setMinPersons(Number(event.target.value))}
      />
      <p className="mt-4 text-sm text-gray-600">
        {visibleReservations.length} reservas visibles de {reservations.length}{" "}
        totales.
      </p>

      {visibleReservations.length === 0 ? (
        <p className="mt-4 text-sm text-gray-600">
          No hay reservas que cumplan con el filtro.
        </p>
      ) : (
        <ul className="mt-4">
          {visibleReservations.map((reservation) => (
            <li key={reservation.id} className="border p-2 mb-2 rounded">
              {reservation.name} - {reservation.persons}{" "}
              {reservation.persons === 1 ? "persona" : "personas"}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
