/**
 * Les 26 provinces de la RDC (Constitution de 2006, découpage effectif depuis 2015),
 * avec leur chef-lieu et quelques villes principales. Pour ajouter une ville,
 * il suffit de compléter la liste `cities` de sa province.
 */
export const DRC_PROVINCES = Object.freeze([
  { name: 'Bas-Uele', capital: 'Buta', cities: ['Buta', 'Aketi'] },
  { name: 'Équateur', capital: 'Mbandaka', cities: ['Mbandaka', 'Bikoro'] },
  { name: 'Haut-Katanga', capital: 'Lubumbashi', cities: ['Lubumbashi', 'Likasi', 'Kipushi'] },
  { name: 'Haut-Lomami', capital: 'Kamina', cities: ['Kamina'] },
  { name: 'Haut-Uele', capital: 'Isiro', cities: ['Isiro', 'Watsa'] },
  { name: 'Ituri', capital: 'Bunia', cities: ['Bunia', 'Aru', 'Mahagi'] },
  { name: 'Kasaï', capital: 'Tshikapa', cities: ['Tshikapa'] },
  { name: 'Kasaï-Central', capital: 'Kananga', cities: ['Kananga'] },
  { name: 'Kasaï-Oriental', capital: 'Mbuji-Mayi', cities: ['Mbuji-Mayi'] },
  { name: 'Kinshasa', capital: 'Kinshasa', cities: ['Kinshasa'] },
  { name: 'Kongo-Central', capital: 'Matadi', cities: ['Matadi', 'Boma', 'Mbanza-Ngungu', 'Muanda'] },
  { name: 'Kwango', capital: 'Kenge', cities: ['Kenge'] },
  { name: 'Kwilu', capital: 'Bandundu', cities: ['Bandundu', 'Kikwit'] },
  { name: 'Lomami', capital: 'Kabinda', cities: ['Kabinda', 'Mwene-Ditu'] },
  { name: 'Lualaba', capital: 'Kolwezi', cities: ['Kolwezi'] },
  { name: 'Mai-Ndombe', capital: 'Inongo', cities: ['Inongo'] },
  { name: 'Maniema', capital: 'Kindu', cities: ['Kindu'] },
  { name: 'Mongala', capital: 'Lisala', cities: ['Lisala', 'Bumba'] },
  { name: 'Nord-Kivu', capital: 'Goma', cities: ['Goma', 'Butembo', 'Beni'] },
  { name: 'Nord-Ubangi', capital: 'Gbadolite', cities: ['Gbadolite'] },
  { name: 'Sankuru', capital: 'Lusambo', cities: ['Lusambo'] },
  { name: 'Sud-Kivu', capital: 'Bukavu', cities: ['Bukavu', 'Uvira'] },
  { name: 'Sud-Ubangi', capital: 'Gemena', cities: ['Gemena', 'Zongo'] },
  { name: 'Tanganyika', capital: 'Kalemie', cities: ['Kalemie'] },
  { name: 'Tshopo', capital: 'Kisangani', cities: ['Kisangani'] },
  { name: 'Tshuapa', capital: 'Boende', cities: ['Boende'] },
])

export const PROVINCE_NAMES = Object.freeze(DRC_PROVINCES.map((item) => item.name))

const byName = new Map(DRC_PROVINCES.map((item) => [item.name, item]))

export function isValidProvince(name) {
  return typeof name === 'string' && byName.has(name)
}

/** Villes connues d’une province, triées ; tableau vide si la province est inconnue. */
export function citiesForProvince(name) {
  return [...(byName.get(name)?.cities ?? [])].sort((a, b) => a.localeCompare(b, 'fr'))
}

/** Province d’une ville connue, ou null. */
export function provinceOfCity(city) {
  return DRC_PROVINCES.find((item) => item.cities.includes(city))?.name ?? null
}
