import { Activity, ArrowDownRight, ArrowUpRight, CalendarDays, ChartNoAxesCombined, CircleHelp, Layers3, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { HistoryPanel } from "@/components/history-panel";
import { formatDate, formatFx, formatPercent, formatPln, formatSignedPercent, formatSignedPln, formatUsd } from "@/lib/format";
import { loadDashboard } from "@/lib/load-dashboard";

export default async function Page() {
  const { name, first, latest, history, positions, sectors, risk, initialValue, returnPln, profitPln, stockEffect, fxEffect, carriedSessions } = await loadDashboard();

  return (
    <>
      <a className="skip-link" href="#przeglad">Przejdź do treści</a>
      <header className="topbar">
        <div className="shell topbar-inner">
          <a className="brand" href="#przeglad">
            <span className="brand-mark"><ChartNoAxesCombined size={19} aria-hidden="true" /></span>
            <span>Ryzyko<span className="brand-accent">.</span></span>
          </a>
          <nav aria-label="Sekcje panelu">
            <a href="#przeglad">Przegląd</a>
            <a href="#ryzyko">Ryzyko</a>
            <a href="#pozycje">Pozycje</a>
          </nav>
          <Badge variant="outline" className="dataset-badge"><span aria-hidden="true" /> Dane historyczne</Badge>
        </div>
      </header>

      <main className="shell dashboard" id="przeglad">
        <header className="page-heading">
          <div>
            <h1>Panel ryzyka portfela</h1>
            <p>{name} <span aria-hidden="true">·</span> Akcje USA wyceniane w PLN</p>
          </div>
          <div className="as-of">
            <CalendarDays size={17} aria-hidden="true" />
            <div><span>Ostatnia wycena</span><strong>{formatDate(latest.date)}</strong></div>
          </div>
        </header>

        <dl className="metric-strip">
          <div className="metric">
            <dt><Wallet size={16} aria-hidden="true" /> Wartość portfela</dt>
            <dd>{formatPln(latest.pln)}</dd>
            <dd className="metric-note">Wartość początkowa: {formatPln(initialValue)}</dd>
          </div>
          <div className="metric">
            <dt><ArrowUpRight size={17} aria-hidden="true" /> Stopa zwrotu</dt>
            <dd className={returnPln < 0 ? "negative" : "positive"}>{formatSignedPercent(returnPln)}</dd>
            <dd className="metric-note">Od {formatDate(first.date)} w PLN</dd>
          </div>
          <div className="metric">
            <dt><Activity size={16} aria-hidden="true" /> Zmienność roczna</dt>
            <dd>{risk.volatility === null ? "—" : formatPercent(risk.volatility)}</dd>
            <dd className="metric-note">Z dziennych zmian wartości w PLN</dd>
          </div>
          <div className="metric">
            <dt><ArrowDownRight size={17} aria-hidden="true" /> Maks. obsunięcie</dt>
            <dd className="negative">{formatPercent(risk.maxDrawdown)}</dd>
            <dd className="metric-note">Największy spadek od szczytu</dd>
          </div>
        </dl>

        <div className="overview-grid">
          <HistoryPanel history={history.map(({ date, pln, fx, drawdown }) => ({ date, pln, fx, drawdown }))} />
          <section className="panel exposure" aria-labelledby="exposure-heading">
            <header className="panel-header">
              <div>
                <h2 id="exposure-heading">Struktura portfela</h2>
                <p>Udział sektorów w ostatniej wycenie</p>
              </div>
              <Layers3 size={20} aria-hidden="true" className="panel-icon" />
            </header>
            <div className="sector-band" aria-hidden="true">
              {sectors.map(({ name, weight }, index) => (
                <span key={name} data-sector={index} style={{ flexGrow: weight }} />
              ))}
            </div>
            <ul className="sector-list">
              {sectors.map(({ name, weight }, index) => (
                <li key={name}>
                  <span className="sector-key" data-sector={index} aria-hidden="true" />
                  <span>{name}</span><strong>{formatPercent(weight)}</strong>
                </li>
              ))}
            </ul>
            <div className="exposure-footer"><span>Spółki w portfelu</span><strong>{positions.length}</strong></div>
          </section>
        </div>

        <section id="ryzyko" className="dashboard-section" aria-labelledby="risk-heading">
          <header className="section-heading">
            <h2 id="risk-heading">Ryzyko i wynik</h2>
            <p>Pełny okres: {formatDate(first.date)} – {formatDate(latest.date)}</p>
          </header>
          <div className="risk-grid">
            <article className="panel risk-panel">
              <h3>Ryzyko dzienne</h3>
              <dl className="analysis-list">
                <div><dt>Historyczny VaR 95%</dt><dd>{formatPercent(risk.valueAtRisk)}</dd></div>
                <div><dt>VaR przy ostatniej wycenie</dt><dd>{formatPln(risk.valueAtRiskPln)}</dd></div>
                <div><dt>Kurs USD/PLN</dt><dd>{formatFx(latest.fx)}</dd></div>
              </dl>
              <p>W próbie historycznej około 5% sesji przyniosło straty większe od tego progu. VaR nie jest limitem straty.</p>
            </article>
            <article className="panel risk-panel">
              <h3>Skąd wziął się wynik w PLN?</h3>
              <dl className="analysis-list">
                <div><dt>Zmiana cen akcji przy kursie początkowym</dt><dd>{formatSignedPln(stockEffect)}</dd></div>
                <div><dt>Zmiana kursu USD/PLN przy końcowej wartości w USD</dt><dd>{formatSignedPln(fxEffect)}</dd></div>
                <div><dt>Łączna zmiana wartości</dt><dd>{formatSignedPln(profitPln)}</dd></div>
              </dl>
              <p>Wpływ kursu obejmuje też efekt jednoczesnej zmiany cen akcji i kursu walutowego.</p>
            </article>
          </div>
        </section>

        <section id="pozycje" className="dashboard-section" aria-labelledby="positions-heading">
          <header className="section-heading"><h2 id="positions-heading">Pozycje portfela</h2><p>Według wartości w PLN, od największej pozycji</p></header>
          <div className="panel position-panel">
            <Table aria-label="Pozycje portfela według wartości">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Spółka</TableHead>
                  <TableHead scope="col">Cena w USD</TableHead>
                  <TableHead scope="col">Wartość w PLN</TableHead>
                  <TableHead scope="col">Udział początkowy</TableHead>
                  <TableHead scope="col">Udział końcowy</TableHead>
                  <TableHead scope="col">Stopa zwrotu w PLN</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map((position) => (
                  <TableRow key={position.ticker}>
                    <TableCell><strong>{position.ticker}</strong><span className="company-name">{position.name}</span></TableCell>
                    <TableCell>{formatUsd(position.price)}</TableCell>
                    <TableCell>{formatPln(position.value)}</TableCell>
                    <TableCell>{formatPercent(position.initialWeight)}</TableCell>
                    <TableCell>{formatPercent(position.weight)}</TableCell>
                    <TableCell className={position.returnPln < 0 ? "negative" : "positive"}>{formatSignedPercent(position.returnPln)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        <details className="methodology">
          <summary><CircleHelp size={17} aria-hidden="true" /> Metodyka i źródła danych</summary>
          <div>
            <p>Wycena wykorzystuje dostarczone ceny zamknięcia i średnie kursy USD/PLN z tabeli A NBP. W {carriedSessions} sesjach bez publikacji kursu użyto ostatniego kursu dostępnego w danym dniu lub wcześniej.</p>
            <p>Wagi z dnia startu określają liczbę akcji (dopuszczamy ułamki). Portfel nie jest równoważony; model nie dolicza dywidend, podatków ani prowizji. Obsunięcie mierzymy względem najwyższej dotychczasowej wyceny w PLN.</p>
            <p>Zmienność to odchylenie standardowe z próby dziennych stóp zwrotu w PLN pomnożone przez pierwiastek z 252. VaR to 95. percentyl dziennych strat, nie mniejszy niż zero.</p>
          </div>
        </details>
        <footer className="site-footer">
          <span>Dane historyczne S&amp;P 500 i NBP · Materiał edukacyjny, nie porada inwestycyjna.</span>
          <a href="https://www.tradingview.com/" rel="noreferrer">Wykres: TradingView Lightweight Charts™</a>
        </footer>
      </main>
    </>
  );
}
