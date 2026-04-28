// utils/helpers.js
export function formatNumber(value) {
  return Number(value).toFixed(3);
}

export function isCardExpired(date) {
  const [jour, mois, annee] = date.split("-").map(Number);
  const expirationDate = new Date(2000 + annee, mois - 1, jour);
  const currentDate = new Date();
  return expirationDate > currentDate;
}