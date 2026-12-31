"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatPercent } from "@/lib/presentation";
import { encodeWeights, normalizeWeights, weightPercentInput, withWeights, type Weights } from "@/lib/portfolio/weights";

function draftWeights(weights: Weights) {
  return Object.fromEntries(Object.entries(weights).map(([ticker, value]) => [ticker, weightPercentInput(value)]));
}

export function WeightsEditor({ tickers, weights, defaults }: { tickers: string[]; weights: Weights; defaults: Weights }) {
  const [draft, setDraft] = useState(() => draftWeights(weights));
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [dirty, setDirty] = useState(false);
  const router = useRouter();
  const percentages = Object.fromEntries(tickers.map(ticker => [ticker, Number(draft[ticker] ?? 0)]));
  const total = Object.values(percentages).reduce((sum, value) => sum + value, 0);
  const invalidTotal = !Number.isFinite(total) || total <= 0;
  const invalid = invalidTotal || Object.values(percentages).some(value => !Number.isFinite(value) || value < 0);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (invalid) {
      setMessage("Podaj nieujemne wagi, których suma jest większa od zera.");
      return;
    }
    setMessage("Wagi przekazano do przeliczenia.");
    setDirty(false);
    startTransition(() => router.push(withWeights("/", encodeWeights(percentages)), { scroll: false }));
  }

  return (
    <details className="editor group" id="wagi">
      <summary>
        <h2>
          <SlidersHorizontal size={19} aria-hidden="true" />
          <span>Wagi portfela</span>
          <span className="editor-hint" aria-hidden="true">Edytuj udziały początkowe</span>
          <ChevronDown size={18} className="ml-auto group-open:rotate-180" aria-hidden="true" />
        </h2>
      </summary>
      <form className="editor-body" onSubmit={apply} autoComplete="off">
        <p>Wpisz udziały w procentach. Przeliczenie przeskaluje wagi do 100% i zapisze je w adresie strony.</p>
        <FieldSet>
          <FieldLegend className="sr-only">Wagi początkowe spółek</FieldLegend>
          <FieldGroup className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {tickers.map(ticker => (
              <Field key={ticker} data-invalid={percentages[ticker] < 0 || undefined}>
                <FieldLabel htmlFor={`weight-${ticker}`} translate="no">{ticker} (%)</FieldLabel>
                <Input id={`weight-${ticker}`} name={`weight-${ticker}`} type="number" step="any" min={0} inputMode="decimal"
                  aria-describedby={percentages[ticker] < 0 ? `error-${ticker}` : undefined}
                  aria-invalid={percentages[ticker] < 0 || undefined}
                  value={draft[ticker] ?? ""}
                  onChange={event => {
                    const value = event.target.value;
                    setDraft(previous => ({ ...previous, [ticker]: value }));
                    setMessage("");
                    setDirty(true);
                  }} />
                {percentages[ticker] < 0 ? <p id={`error-${ticker}`} className="text-xs">Wpisz wartość od zera.</p> : null}
              </Field>
            ))}
          </FieldGroup>
        </FieldSet>
        <div className="editor-actions">
          <output aria-live="polite">Suma: <strong>{Number.isFinite(total) ? formatPercent(total / 100) : "nieprawidłowa"}</strong></output>
          <Button type="button" variant="outline" onClick={() => {
            if (invalid) {
              setMessage("Normalizacja wymaga nieujemnych wag o dodatniej sumie.");
              return;
            }
            setDraft(draftWeights(normalizeWeights(percentages)));
            setDirty(true);
            setMessage("Znormalizowano wagi. Wybierz Przelicz, aby je zastosować.");
          }}>Normalizuj</Button>
          <Button type="button" variant="outline" onClick={() => {
            setDraft(draftWeights(defaults));
            setDirty(true);
            setMessage("Przywrócono wartości domyślne. Wybierz Przelicz, aby je zastosować.");
          }}>Przywróć domyślne</Button>
          <Button type="submit" disabled={pending}>{pending ? "Przeliczanie…" : "Przelicz"}</Button>
        </div>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}
