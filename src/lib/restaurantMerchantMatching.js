export const SIMILARITY_THRESHOLD = 0.46

export function exactName(name) {
  return (name || '').trim().toLocaleLowerCase()
}

export function normalizedName(name) {
  return exactName(name)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

function bigrams(value) {
  if (value.length < 2) return value ? [value] : []
  return Array.from({ length: value.length - 1 }, (_, index) => value.slice(index, index + 2))
}

function diceCoefficient(left, right) {
  if (left === right) return 1
  const leftPairs = bigrams(left)
  const rightPairs = bigrams(right)
  if (leftPairs.length === 0 || rightPairs.length === 0) return 0

  const remaining = new Map()
  rightPairs.forEach(pair => remaining.set(pair, (remaining.get(pair) || 0) + 1))

  let overlap = 0
  leftPairs.forEach(pair => {
    const count = remaining.get(pair) || 0
    if (count > 0) {
      overlap += 1
      remaining.set(pair, count - 1)
    }
  })

  return (2 * overlap) / (leftPairs.length + rightPairs.length)
}

export function nameSimilarity(leftName, rightName) {
  const left = normalizedName(leftName)
  const right = normalizedName(rightName)
  if (!left || !right) return 0
  if (left === right) return 1

  const dice = diceCoefficient(left, right)
  const leftTokens = new Set(left.split(' '))
  const rightTokens = new Set(right.split(' '))
  const sharedTokens = [...leftTokens].filter(token => rightTokens.has(token)).length
  const tokenScore = sharedTokens / Math.max(leftTokens.size, rightTokens.size)
  const containmentScore = left.includes(right) || right.includes(left)
    ? Math.min(left.length, right.length) / Math.max(left.length, right.length)
    : 0

  return Math.max(dice, tokenScore, containmentScore)
}

export function buildComparisonGroups(restaurants, merchants, associations) {
  const merchantById = new Map(merchants.map(merchant => [merchant.id, merchant]))
  const associationsByRestaurant = new Map()
  const associatedMerchantIds = new Set()

  associations.forEach(association => {
    const merchant = merchantById.get(association.externalMerchantId)
    if (!merchant) return
    associatedMerchantIds.add(merchant.id)
    const linked = associationsByRestaurant.get(association.restaurantId) || []
    linked.push(merchant)
    associationsByRestaurant.set(association.restaurantId, linked)
  })

  const availableMerchants = merchants
    .filter(merchant => !associatedMerchantIds.has(merchant.id))
    .sort((left, right) => left.currentName.localeCompare(right.currentName))

  const groups = { associated: [], exact: [], similar: [], unmatched: [] }

  restaurants
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name))
    .forEach(restaurant => {
      const linkedMerchants = associationsByRestaurant.get(restaurant.id) || []
      if (linkedMerchants.length > 0) {
        groups.associated.push({ restaurant, linkedMerchants, candidates: [] })
        return
      }

      const exactMatches = availableMerchants
        .filter(merchant => exactName(merchant.currentName) === exactName(restaurant.name))
        .map(merchant => ({ merchant, score: 1 }))

      if (exactMatches.length > 0) {
        groups.exact.push({ restaurant, linkedMerchants: [], candidates: exactMatches })
        return
      }

      const similarMatches = availableMerchants
        .map(merchant => ({ merchant, score: nameSimilarity(restaurant.name, merchant.currentName) }))
        .filter(candidate => candidate.score >= SIMILARITY_THRESHOLD)
        .sort((left, right) => right.score - left.score || left.merchant.currentName.localeCompare(right.merchant.currentName))
        .slice(0, 8)

      if (similarMatches.length > 0) {
        groups.similar.push({ restaurant, linkedMerchants: [], candidates: similarMatches })
        return
      }

      groups.unmatched.push({ restaurant, linkedMerchants: [], candidates: [] })
    })

  return { groups, availableMerchants }
}
