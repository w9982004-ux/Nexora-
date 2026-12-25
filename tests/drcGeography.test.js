import test from 'node:test'
import assert from 'node:assert/strict'
import { DRC_PROVINCES, PROVINCE_NAMES, citiesForProvince, isValidProvince, provinceOfCity } from '../src/drcGeography.js'

test('contient exactement les 26 provinces, sans doublon', () => {
  assert.equal(PROVINCE_NAMES.length, 26)
  assert.equal(new Set(PROVINCE_NAMES).size, 26)
  for (const name of ['Kinshasa', 'Kongo-Central', 'Nord-Kivu', 'Sud-Kivu', 'Haut-Katanga', 'Lualaba', 'Tshopo', 'Équateur', 'Kasaï-Oriental']) assert.ok(isValidProvince(name), name)
})

test('chaque province a un chef-lieu présent dans ses villes', () => {
  for (const province of DRC_PROVINCES) assert.ok(province.cities.includes(province.capital), province.name)
})

test('aucune ville n’est rattachée à deux provinces', () => {
  const cities = DRC_PROVINCES.flatMap((item) => item.cities)
  assert.equal(new Set(cities).size, cities.length)
})

test('retrouve les villes et la province', () => {
  assert.deepEqual(citiesForProvince('Nord-Kivu'), ['Beni', 'Butembo', 'Goma'])
  assert.deepEqual(citiesForProvince('Inconnue'), [])
  assert.equal(provinceOfCity('Kikwit'), 'Kwilu')
  assert.equal(provinceOfCity('Paris'), null)
  assert.equal(isValidProvince('kinshasa'), false)
})
