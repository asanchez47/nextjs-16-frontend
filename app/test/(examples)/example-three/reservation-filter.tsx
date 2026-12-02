export function ReservationFilter({
  value,
  onChange,
}: {
  value: number;
  onChange: (newValue: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="min-persons">Más de cuántas personas:</label>
      <input
        id="min-persons"
        type="number"
        min={0}
        className="w-20 rounded-md border px-2 py-1"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}