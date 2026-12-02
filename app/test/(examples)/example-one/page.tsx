const reservations = [
  { id: 1, name: "Ana", persons: 2 },
  { id: 2, name: "Juan", persons: 4 },
  { id: 3, name: "Pedro", persons: 1 },
  { id: 4, name: "Maria", persons: 3 },
];

export default function Ejercicio1() {

  const numberAllowed = 1;  

  const bigReservations = reservations.filter((res) => res.persons > numberAllowed);  

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold">Reservas</h1>

      {bigReservations.length === 0 ? (
        <p className="text-gray-600">No hay reservas con más de {numberAllowed} personas.</p>

      ) : (
      <ul className="list-disc pl-6">
        {bigReservations.map((res) => (
            <li key={res.id}>
              {res.name} - {res.persons}{" "}
              {res.persons === 1 ? "persona" : "personas"}
            </li>
          ))}
      </ul>
        )}
    </div>
  );
}
