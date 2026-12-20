# Strony oparte na psychologii klienta

Strony, które nie wymieniają usług, tylko opowiadają historię klienta: co czuje, czego naprawdę potrzebuje i jak wygląda pierwszy krok. Każda sekcja opiera się na konkretnym mechanizmie psychologicznym.

- `stomatolog/index.html` – gabinet stomatologiczny (dane przykładowe: Stomatologia Przystań).

## Kolejność opowieści

1. **Hero** – zdejmuje presję: pierwsza wizyta to rozmowa, nie zabieg (mały pierwszy krok, autonomia).
2. **Historia** – pętla odkładania i liczba z badań: „to normalne, nie słabość” (unikanie informacji, norma społeczna, brak oceniania).
3. **Nikt nie przychodzi po plombę** – trzy ukryte potrzeby: funkcjonalna, społeczna, emocjonalna (Jobs to be Done, efekt Zeigarnik).
4. **Co czujesz?** – odwiedzający nazywa emocję i dostaje odpowiedź (affect labeling, personalizacja).
5. **Twoje zasady** – podniesiona ręka i inne obietnice (poczucie kontroli).
6. **Pierwsza wizyta minuta po minucie** – przewidywalność zmniejsza lęk, SMS następnego dnia (reguła szczytu i końca).
7. **Lekarz** – zdanie w pierwszej osobie (sympatia, zaufanie).
8. **Opinie z Google** – trzy prawdziwe opinie z wizytówki, wybrane tak, żeby opowiadały drogę.
9. **Od czego zacząć?** – trzy „drzwi” i gotowe zdanie do powiedzenia przez telefon albo SMS (mniej wyborów, intencja implementacyjna).
10. **Konkrety** – ceny z góry, godziny, dojazd.
11. **Stopka** – „bez presji, wróć, kiedy zechcesz” (dobre zakończenie).

## Jak dostosować do klienta

Zmień nazwę, adres, telefon (stałe `TEL` i `TELH` w skrypcie oraz stopka i JSON-LD w `<head>`), ceny (tablica `price`), godziny (`hrs`), opis lekarza i wklej trzy opinie z wizytówki Google w sekcji „Historie pacjentów”. Na produkcji czcionki Instrument Serif i Figtree warto hostować razem ze stroną.
