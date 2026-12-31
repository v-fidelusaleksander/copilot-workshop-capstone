"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <main className="error-state">
      <h1>Nie udało się obliczyć wyceny</h1>
      <p>Sprawdź, czy w katalogu data/ znajdują się kompletne pliki źródłowe, i spróbuj ponownie.</p>
      <button type="button" onClick={reset}>Spróbuj ponownie</button>
    </main>
  );
}
