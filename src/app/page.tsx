export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-16">
      <p className="text-sm uppercase tracking-widest text-zinc-500">Copilot workshop · capstone</p>
      <h1 className="text-4xl font-semibold tracking-tight">Portfel walutowy</h1>
      <p className="text-lg text-zinc-600">
        Starter aplikacji, która zastąpi arkusz <code>portfel_v7_FINAL_poprawki_Ania.xlsx</code>.
        Na razie nic tu nie ma — zbuduj ją z Copilotem.
      </p>
      <ol className="list-decimal space-y-2 pl-6 text-zinc-700">
        <li>
          Otwórz <code>docs/starter-prompt.md</code> i wklej prompt do aplikacji GitHub Copilot.
        </li>
        <li>
          Plan budowy: <code>docs/plan.md</code>. Pomysły na rozszerzenia: <code>docs/ideas.md</code>.
        </li>
        <li>
          Dane (fikcyjne): <code>data/</code>. Kursy offline: <code>data/fixtures/</code>.
        </li>
      </ol>
    </main>
  );
}
