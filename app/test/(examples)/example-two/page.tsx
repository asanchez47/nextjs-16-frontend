import { ReservationList } from "./reservation-list";

const reservations = [
  { id: 1, name: "Ana", persons: 2 },
  { id: 2, name: "Juan", persons: 4 },
  { id: 3, name: "Pedro", persons: 1 },
  { id: 4, name: "Maria", persons: 3 },
];

export default function ExampleTwo() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold">Reservas</h1>
      <ReservationList reservations={reservations} />
    </div>
  );
}