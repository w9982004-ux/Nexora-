import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_NOTIFICATIONS, addNotification, countUnread, markAllNotificationsRead } from '../src/notifications.js'

test('ajoute une notification non lue en tête de liste', () => {
  const first = addNotification([], { text: 'Favori ajouté', page: 'Favoris' })
  const second = addNotification(first, { text: ' Message envoyé ' })
  assert.deepEqual(second.map((item) => item.id), [2, 1])
  assert.equal(second[0].text, 'Message envoyé')
  assert.equal(second[0].page, null)
  assert.equal(countUnread(second), 2)
  assert.equal(first.length, 1)
})

test('ignore les notifications vides', () => {
  const list = []
  assert.equal(addNotification(list, { text: '   ' }), list)
  assert.equal(addNotification(list, null), list)
})

test('marque tout comme lu sans recréer une liste déjà lue', () => {
  const read = markAllNotificationsRead(addNotification([], { text: 'Bienvenue' }))
  assert.equal(countUnread(read), 0)
  assert.equal(markAllNotificationsRead(read), read)
})

test('limite le nombre de notifications conservées', () => {
  let list = []
  for (let index = 0; index < MAX_NOTIFICATIONS + 5; index += 1) list = addNotification(list, { text: `n${index}` })
  assert.equal(list.length, MAX_NOTIFICATIONS)
  assert.equal(list[0].text, `n${MAX_NOTIFICATIONS + 4}`)
})

import { NOTIFICATION_TYPES, filterNotifications, removeNotification, setNotificationRead } from '../src/notifications.js'

test('types de notification et type par défaut', () => {
  assert.deepEqual(NOTIFICATION_TYPES.map((t) => t.id), ['reponse', 'message', 'publication', 'statut', 'alerte', 'systeme'])
  const list = addNotification(addNotification([], { text: 'a', type: 'alerte' }), { text: 'b', type: 'inconnu' })
  assert.deepEqual(list.map((n) => n.type), ['systeme', 'alerte'])
})

test('lu / non lu individuellement, filtres et suppression', () => {
  let list = addNotification(addNotification([], { text: 'a', type: 'message' }), { text: 'b', type: 'statut' })
  list = setNotificationRead(list, 1)
  assert.equal(countUnread(list), 1)
  assert.deepEqual(filterNotifications(list, { unreadOnly: true }).map((n) => n.id), [2])
  assert.deepEqual(filterNotifications(list, { type: 'message' }).map((n) => n.id), [1])
  list = setNotificationRead(list, 1, false)
  assert.equal(countUnread(list), 2)
  assert.deepEqual(removeNotification(list, 2).map((n) => n.id), [1])
})
