# Szablon stron dla lokalnych firm

Jeden responsywny szablon (telefon, tablet, komputer) z wariantami dla branż: **stomatolog**, **fryzjer**, **gastronomia**, **barber** (premium). Dla każdego klienta tworzysz jeden plik z danymi, a skrypt generuje gotową, statyczną stronę do wgrania na Hostinger albo serwer klienta.

## Jak zrobić stronę dla nowego klienta

1. Skopiuj najbliższy plik z `klienci/` (np. `demo-fryzjer.json`) i nazwij go nazwą klienta, np. `klienci/salon-anna.json`.
2. Zmień w nim `slug` (nazwa folderu strony, np. `salon-anna`), dane firmy, godziny, usługi z cenami, zespół i opinie.
3. Zdjęcia wrzuć do folderu `klienci/<slug>/` i podawaj je w pliku jako `img/nazwa.jpg`.
4. Za pierwszym razem zainstaluj czcionki (`npm install`), potem zbuduj stronę:

   ```
   node szablon/build.mjs klienci/salon-anna.json
   ```

5. Gotowa strona jest w `dist/salon-anna/`. Ten folder wgrywasz na hosting.

Bez argumentu `node szablon/build.mjs` buduje wszystkie pliki z `klienci/`.

## Zdjęcia i wideo z Higgsfield

Nagłówek ma miejsce na wideo albo duże zdjęcie, wycięte w kształt branży (łuk dla gabinetu, pastylka dla salonu, otwór pieca dla pizzerii). Bez pliku pokazuje się animowana grafika w kolorach klienta.

```json
"hero": { "wideo": "img/hero.mp4", "zdjecie": "img/hero.jpg", "opisZdjecia": "Wnętrze gabinetu" }
```

Najlepiej sprawdza się wideo pionowe 4:5, 5–8 sekund, w pętli, bez dźwięku, do ok. 4 MB. Zdjęcie służy jako okładka, zanim wideo się wczyta. Galeria przyjmuje zarówno zdjęcia, jak i krótkie pliki `.mp4`.

## Pakiet premium: kinowa historia przewijana klatka po klatce

Zamiast zwykłego nagłówka strona może zaczynać się od przypiętej sekcji, w której przewijanie odtwarza wideo klatka po klatce, a tekst zmienia się w 2–4 rozdziałach. Przykład: `klienci/demo-barber.json` (branża `barber`, klatki zastępcze do podmiany).

1. Wygeneruj w Higgsfield wideo 5–10 sekund, najlepiej jeden płynny ruch kamery (np. najazd na fotel, cięcie z bliska, odwrócenie klienta do kamery).
2. Zamień je na klatki (potrzebny ffmpeg):

   ```
   szablon/klatki.sh wideo.mp4 klienci/<slug>/historia 120
   ```

3. W pliku klienta dodaj sekcję `historia`:

   ```json
   "historia": {
     "klatki": { "desktop": "img/historia/desktop/frame-", "mobile": "img/historia/mobile/frame-", "liczba": 120 },
     "rozdzialy": [
       { "nad": "Barber w Słomnikach", "naglowek": "Męskie cięcie.|Bez pośpiechu.", "tekst": "…", "przycisk": "Zarezerwuj fotel" },
       { "nad": "Precyzja", "naglowek": "Kontur, który|trzyma formę.", "tekst": "…" }
     ]
   }
   ```

Ostatnia linia nagłówka rozdziału jest w kolorze akcentu. Dodatkowe sekcje premium: `baner` (hasło na całą szerokość z przyciskiem), `faq` (pytania przed wizytą, też jako dane dla Google) i pole `czas` przy usługach w cenniku.

## Co ma każda strona

- Układ najpierw pod telefon: menu rozwijane, duży przycisk „Zadzwoń” przyklejony u dołu ekranu, na komputerze numer w nagłówku.
- Jedno zaaranżowane wejście przy otwarciu strony: hasło wysuwa się linia po linii, a grafika się odsłania. Osoby z włączonym ograniczeniem ruchu widzą stronę bez animacji.
- Status „Otwarte teraz” albo „Zamknięte, otwieramy jutro o 10:00” liczony z godzin klienta, z wyróżnionym dzisiejszym dniem.
- Cennik w zakładkach, opinie przewijane przyciskami, galeria przesuwana palcem.
- Własne czcionki hostowane razem ze stroną, bez Google Fonts.
- Sekcje: nagłówek z atutami, o nas, usługi z cennikiem (w gastronomii „Menu”), zespół, galeria, opinie z Google, kontakt z godzinami, mapą i przyciskiem „Wyznacz trasę”.
- Sekcje bez danych w pliku po prostu się nie pokazują.
- Dane strukturalne schema.org (`Dentist`, `HairSalon`, `Restaurant`) z adresem i godzinami, które pomagają Google powiązać stronę z wizytówką.
- Kolory i czcionki branży można nadpisać polem `wyglad` w pliku klienta, np. `"wyglad": { "kolory": { "akcent": "#1d4ed8" } }`.

## Pola pliku klienta

| Pole | Opis |
| --- | --- |
| `slug` | Nazwa folderu wynikowego |
| `branza` | `stomatolog`, `fryzjer`, `gastronomia` albo `barber` |
| `nazwa`, `nazwaKrotka` | Pełna nazwa firmy i krótka do nagłówka |
| `naglowek`, `podtytul` | Główne hasło (znak `|` dzieli je na linie) i zdanie pod nim |
| `hero` | `wideo`, `zdjecie`, `opisZdjecia` |
| `telefon`, `email` | Kontakt |
| `adres` | `ulica`, `kod`, `miasto`, `okolica` |
| `mapaZapytanie` | Co wpisać w mapę (domyślnie nazwa i adres) |
| `rezerwacja` | Link do rezerwacji online (np. ZnanyLekarz, Booksy) |
| `godziny` | `pon` … `nd`, np. `"10:00-20:00"` albo `"zamknięte"` |
| `godzinyUwaga`, `atuty` | Dopisek pod godzinami, krótkie atuty w nagłówku |
| `oNas` | `tytul` i lista `akapity` |
| `uslugi` | Grupy z `nazwa`, `opis` i `pozycje` (`nazwa`, `cena`) |
| `zespol` | `imie`, `rola`, opcjonalnie `zdjecie` |
| `galeria` | Lista `{ "src", "opis" }` |
| `opinie` | `ocena`, `liczba`, `cytaty`, `linkOpinie`, `linkWystaw` |
| `historia` | Kinowa historia: `klatki` i `rozdzialy` (pakiet premium) |
| `baner` | `tekst` (znak `|` dzieli linie), `przycisk`, `link`, `zdjecie` |
| `faq` | Lista `{ "pytanie", "odpowiedz" }` |
| `seo` | `tytul` i `opis` strony w Google |

## Uwaga dla gabinetów lekarskich i stomatologicznych

Strona lekarza dentysty musi mieć charakter informacyjny: bez haseł typu „najlepszy dentysta” i bez promocji cenowych. Demo stomatologa pokazuje bezpieczny ton.

Pliki `demo-*.json` zawierają zmyślone dane. Repozytorium jest publiczne, więc danych prawdziwych klientów nie dodawaj tu przed podpisaniem umowy.
