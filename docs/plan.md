# Plan — Panel ryzyka portfela

| Strona | Zakres |
| --- | --- |
| Pulpit (`/`) | Wycena w PLN, porównanie z równoważonym koszykiem, stopa zwrotu, zmienność i obsunięcie od szczytu. |
| Spółka (`/spolka`, `/spolka/[ticker]`) | Wybór spośród 29 spółek; świece OHLC w USD i wolumen we wspólnej skali czasu. Każdy ticker ma własny statyczny adres, a przeglądarka dostaje dane jednej spółki. |
| Ryzyko (`/ryzyko`) | Macierz Pearsona dla dziennych zwrotów spółek w PLN oraz jednodniowy historyczny VaR 95% i 99% w procentach i PLN. |
| Stres-testy (`/stres-testy`) | Dwa historyczne epizody z danych (sierpień 2015 i luty 2018) oraz trzy hipotetyczne szoki cen i USD/PLN. |

1. Skonfigurować Next.js, testy i lokalne komponenty UI. Zweryfikować schematy danych po stronie serwera.
2. Napisać i przetestować funkcje wyceny, ryzyka i scenariuszy w `src/lib`.
3. Zbudować cztery polskojęzyczne widoki; użyć Lightweight Charts v5 do wszystkich szeregów czasowych.
4. Uruchomić `npm run verify` i `npm run test:e2e`; sprawdzić wszystkie strony w przeglądarce Playwright.

**Założenia.** Dane obejmują 1 259 sesji od 08.02.2013 do 07.02.2018. Portfel i benchmark startują od 1 mln PLN; utrzymują stałą liczbę akcji, a benchmark dzieli kapitał po równo na te same 13 spółek tylko na starcie. Bez kosztów i dywidend; wycena to cena zamknięcia w USD razy ostatni dostępny średni kurs NBP z tego dnia lub wcześniejszy. Używamy wspólnych sesji, bez uzupełniania cen. Zmienność roczna to odchylenie standardowe z próby × √252; VaR to empiryczny kwantyl dziennych strat z historycznej ścieżki portfela (zmienne wagi, metoda najbliższej rangi i minimum 0), odniesiony do końcowej wyceny. Scenariusze historyczne pokazują zmianę między zamknięciami, a hipotetyczne stosują mnożniki cen i FX do ostatniej wyceny. Brak danych na żywo; wyniki mają charakter edukacyjny.

**Kierunek UI (założenie).** Narzędzie analityczne: spokojna jasna powierzchnia, ciemna nawigacja, niebieski portfel, bursztynowy benchmark i jednoznaczne etykiety liczbowe.
