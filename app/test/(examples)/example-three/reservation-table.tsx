export type Reservation = {
  id: number;
  name: string;
  persons: number;
};

export function ReservationTable({
  reservations,
}: {
  reservations: Reservation[];
}) {
  if (reservations.length === 0) {
    return <p className="mt-4 text-sm text-gray-600">No hay reservas.</p>;
  }

  return (
    <ul className="mt-4">
      {reservations.map((reservation) => (
        <li key={reservation.id} className="mb-2 rounded border p-2">
          {reservation.name} - {reservation.persons}{" "}
          {reservation.persons === 1 ? "persona" : "personas"}
        </li>
      ))}
    </ul>
  );
}