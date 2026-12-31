import Link from "next/link";

export default function NotFound() {
  return (
    <div className="stack">
      <header className="page-header">
        <div><h1>Nie znaleziono strony</h1><p>Sprawdź adres lub wybierz spółkę z listy dostępnych notowań.</p></div>
      </header>
      <Link href="/spolka" className="w-fit text-primary underline underline-offset-4">Przejdź do wyboru spółki</Link>
    </div>
  );
}
