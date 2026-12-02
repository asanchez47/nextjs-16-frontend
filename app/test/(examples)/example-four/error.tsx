"use client";

export default function Error({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return (
    <div className="container mx-auto py-6">
      <h2 className="text-xl font-bold">Algo salió mal</h2>
      <p className="text-gray-600">{error.message}</p>
      <button
        type="button"
        className="mt-4 rounded-md border px-4 py-2"
        onClick={() => retry()}
      >
        Reintentar
      </button>
    </div>
  );
}