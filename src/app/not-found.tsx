import Link from "next/link";

export default function NotFound() {
  return (
    <section>
      <p className="eyebrow">404</p>
      <h1>Nie znaleziono strony</h1>
      <p className="intro">Ten adres nie istnieje lub nie ma w danych notowań wybranej spółki.</p>
      <p className="intro"><Link className="underline" href="/">Wróć do pulpitu</Link></p>
    </section>
  );
}
