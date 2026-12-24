export const cats = [
  "Manucure",
  "Semi-permanent",
  "Gel et extensions",
  "Suppléments",
];
export const styles = [
  "Nude",
  "French",
  "Babyboomer",
  "Nail Art",
  "Rose pastel",
  "Gel",
  "Manucures élégantes",
];
export const days = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];
export const initial = {
  services: [
    "Manucure classique",
    "Manucure complète",
    "Pose semi-permanent",
    "Semi-permanent renforcé",
    "Dépose et nouvelle pose",
    "Pose complète gel",
    "Extension chablon",
    "Gainage sur ongles naturels",
    "Remplissage gel",
    "French manucure",
    "Babyboomer",
    "Nail Art",
    "Réparation d’un ongle",
    "Dépose complète",
  ].map((name, i) => ({
    name,
    cat: cats[i < 2 ? 0 : i < 5 ? 1 : i < 9 ? 2 : 3],
    price: [20, 30, 30, 35, 40, 50, 60, 40, 40, 5, 10, 2, 5, 20][i],
    minutes: [30, 45, 45, 60, 75, 90, 120, 60, 75, 15, 20, 10, 15, 30][i],
  })),
  photos: styles.map((style, i) => ({ style, url: "/" + i + ".webp" })),
  hours: days.map((_, i): string => (i < 2 ? "" : "09:00-18:00")),
  closed: "",
  notice: 24,
  phone: "",
  email: "",
  instagram: "",
  facebook: "",
  whatsapp: "",
};
export type Config = typeof initial;
export const address = "143 avenue Victor Hugo, 26000 Valence, France";
export const maps =
  "https://www.google.com/maps?q=" + encodeURIComponent(address);
export const money = (i: number, p: number) =>
  (i === 11 ? "Dès " : [9, 10].includes(i) ? "+" : "") +
  p +
  " €" +
  (i === 11 ? " / ongle" : "");
