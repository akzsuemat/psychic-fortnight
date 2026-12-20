# Szablon stron dla lokalnych firm

Jeden responsywny szablon (telefon, tablet, komputer) z wariantami dla branż: **stomatolog**, **fryzjer**, **gastronomia**. Dla każdego klienta tworzysz jeden plik z danymi, a skrypt generuje gotową, statyczną stronę do wgrania na Hostinger albo serwer klienta.

## Jak zrobić stronę dla nowego klienta

1. Skopiuj najbliższy plik z `klienci/` (np. `demo-fryzjer.json`) i nazwij go nazwą klienta, np. `klienci/salon-anna.json`.
2. Zmień w nim `slug` (nazwa folderu strony, np. `salon-anna`), dane firmy, godziny, usługi z cenami, zespół i opinie.
3. Zdjęcia wrzuć do folderu `klienci/<slug>/` i podawaj je w pliku jako `img/nazwa.jpg`.
4. Zbuduj stronę (potrzebny tylko Node.js, bez instalowania paczek):

   ```
   node szablon/build.mjs klienci/salon-anna.json
   ```

5. Gotowa strona jest w `dist/salon-anna/`. Ten folder wgrywasz na hosting.

Bez argumentu `node szablon/build.mjs` buduje wszystkie pliki z `klienci/`.

## Co ma każda strona

- Układ najpierw pod telefon: duży przycisk „Zadzwoń” przyklejony u dołu ekranu, na komputerze numer w nagłówku.
- Sekcje: nagłówek z atutami, o nas, usługi z cennikiem (w gastronomii „Menu”), zespół, galeria, opinie z Google, kontakt z godzinami, mapą i przyciskiem „Wyznacz trasę”.
- Sekcje bez danych w pliku po prostu się nie pokazują.
- Dane strukturalne schema.org (`Dentist`, `HairSalon`, `Restaurant`) z adresem i godzinami, które pomagają Google powiązać stronę z wizytówką.
- Kolory i czcionki branży można nadpisać polem `wyglad` w pliku klienta, np. `"wyglad": { "kolory": { "akcent": "#1d4ed8" } }`.

## Pola pliku klienta

| Pole | Opis |
| --- | --- |
| `slug` | Nazwa folderu wynikowego |
| `branza` | `stomatolog`, `fryzjer` albo `gastronomia` |
| `nazwa`, `nazwaKrotka` | Pełna nazwa firmy i krótka do nagłówka |
| `naglowek`, `podtytul` | Główne hasło i zdanie pod nim |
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
| `seo` | `tytul` i `opis` strony w Google |

## Uwaga dla gabinetów lekarskich i stomatologicznych

Strona lekarza dentysty musi mieć charakter informacyjny: bez haseł typu „najlepszy dentysta” i bez promocji cenowych. Demo stomatologa pokazuje bezpieczny ton.

Pliki `demo-*.json` zawierają zmyślone dane. Repozytorium jest publiczne, więc danych prawdziwych klientów nie dodawaj tu przed podpisaniem umowy.
