// Ustawienia domyślne dla każdej branży. Klient może nadpisać każde pole w swoim pliku JSON.
export const branze = {
  stomatolog: {
    schemaType: "Dentist",
    kolory: { akcent: "#0f766e", akcentJasny: "#ccfbf1", tlo: "#f8fafb", tekst: "#12302d" },
    fonty: "family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Inter:wght@400;500;600",
    czcionki: { naglowki: "'Fraunces', Georgia, serif", tekst: "'Inter', system-ui, sans-serif" },
    etykiety: { uslugi: "Zakres leczenia", cennik: "Cennik", zespol: "Zespół", przycisk: "Umów wizytę" },
  },
  fryzjer: {
    schemaType: "HairSalon",
    kolory: { akcent: "#9a3412", akcentJasny: "#ffedd5", tlo: "#fffaf5", tekst: "#2b1a12" },
    fonty: "family=Playfair+Display:wght@500;700&family=Inter:wght@400;500;600",
    czcionki: { naglowki: "'Playfair Display', Georgia, serif", tekst: "'Inter', system-ui, sans-serif" },
    etykiety: { uslugi: "Usługi", cennik: "Cennik", zespol: "Nasi styliści", przycisk: "Zarezerwuj termin" },
  },
  gastronomia: {
    schemaType: "Restaurant",
    kolory: { akcent: "#b91c1c", akcentJasny: "#fee2e2", tlo: "#fffbf2", tekst: "#2a1a10" },
    fonty: "family=DM+Serif+Display&family=Inter:wght@400;500;600",
    czcionki: { naglowki: "'DM Serif Display', Georgia, serif", tekst: "'Inter', system-ui, sans-serif" },
    etykiety: { uslugi: "Menu", cennik: "Menu", zespol: "Kuchnia", przycisk: "Zadzwoń i zamów" },
  },
};
