// Tożsamość wizualna każdej branży. Klient może nadpisać każde pole polem "wyglad" w swoim pliku JSON.
// Czcionki są hostowane razem ze stroną (bez Google Fonts): szybciej i bez przesyłania danych odwiedzających.

export const czcionki = {
  bricolage: { rodzina: "Bricolage Grotesque", pakiet: "@fontsource-variable/bricolage-grotesque", plik: "bricolage-grotesque", waga: "200 800" },
  figtree: { rodzina: "Figtree", pakiet: "@fontsource-variable/figtree", plik: "figtree", waga: "300 900" },
  syne: { rodzina: "Syne", pakiet: "@fontsource-variable/syne", plik: "syne", waga: "400 800" },
  manrope: { rodzina: "Manrope", pakiet: "@fontsource-variable/manrope", plik: "manrope", waga: "200 800" },
  young: { rodzina: "Young Serif", pakiet: "@fontsource/young-serif", plik: "young-serif", waga: "400", stala: true },
  bigshoulders: { rodzina: "Big Shoulders Display", pakiet: "@fontsource-variable/big-shoulders-display", plik: "big-shoulders-display", waga: "100 900" },
  worksans: { rodzina: "Work Sans", pakiet: "@fontsource-variable/work-sans", plik: "work-sans", waga: "100 900" },
};

export const branze = {
  // Spokój i precyzja: chłodna mięta, głęboki atrament, łagodny łuk uśmiechu w nagłówku.
  stomatolog: {
    schemaType: "Dentist",
    motyw: "jasny",
    kolory: { tlo: "#F3F8F7", powierzchnia: "#FFFFFF", tekst: "#0E2A33", tekstSlaby: "#4A6670", akcent: "#127C73", akcentTlo: "#D6EFEA", iskra: "#FF8A6B" },
    naglowki: "bricolage", tekst: "figtree",
    grafika: "usmiech",
    etykiety: { uslugi: "Zakres leczenia", zespol: "Lekarze", galeria: "Gabinet", przycisk: "Umów wizytę", opinie: "Co mówią pacjenci" },
  },
  // Pewność siebie salonu: śliwka i róż, duża, szeroka typografia, płynne pasma w nagłówku.
  fryzjer: {
    schemaType: "HairSalon",
    motyw: "jasny",
    kolory: { tlo: "#F6EEF1", powierzchnia: "#FFFFFF", tekst: "#2E1027", tekstSlaby: "#6E4F64", akcent: "#A3175F", akcentTlo: "#F2D4E1", iskra: "#E8B04B" },
    naglowki: "syne", tekst: "manrope",
    grafika: "pasma",
    etykiety: { uslugi: "Usługi i ceny", zespol: "Styliści", galeria: "Nasze prace", przycisk: "Zarezerwuj termin", opinie: "Co mówią klienci" },
  },
  // Ciepło pieca: ciemny brąz, szafran i pomidor, żar unoszący się w nagłówku.
  gastronomia: {
    schemaType: "Restaurant",
    motyw: "ciemny",
    kolory: { tlo: "#1F120C", powierzchnia: "#2B1A12", tekst: "#F7E8D4", tekstSlaby: "#C9AE95", akcent: "#F2A93B", akcentTlo: "#3A2418", iskra: "#E0472B" },
    naglowki: "young", tekst: "worksans",
    grafika: "zar",
    etykiety: { uslugi: "Menu", zespol: "Kuchnia", galeria: "Z naszego pieca", przycisk: "Zadzwoń i zamów", opinie: "Co mówią goście" },
  },
  // Premium dla barbera: grafit, mosiądz, wąska, wysoka typografia i kinowa historia przewijana klatka po klatce.
  barber: {
    schemaType: "BarberShop",
    motyw: "ciemny",
    kolory: { tlo: "#141518", powierzchnia: "#1C1D21", tekst: "#F2F0EC", tekstSlaby: "#A9A7A2", akcent: "#C9974A", akcentTlo: "#24221F", iskra: "#C9974A" },
    naglowki: "bigshoulders", tekst: "manrope",
    grafika: "zar",
    etykiety: { uslugi: "Usługi i ceny", zespol: "Barberzy", galeria: "Nasze cięcia", przycisk: "Zarezerwuj fotel", opinie: "Co mówią klienci" },
  },
};
