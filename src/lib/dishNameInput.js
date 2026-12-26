export function formatDishNameInput(value) {
  return value.replace(/(^|[\s/-])(\p{L})/gu, (_, boundary, letter) => boundary + letter.toUpperCase())
}
