import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell>
      <div className="page-heading">
        <div>
          <h1>Nie znaleziono strony</h1>
          <p>Wybierz spółkę z menu lub wróć na <Link className="table-link" href="/">pulpit portfela</Link>.</p>
        </div>
      </div>
    </PageShell>
  );
}
