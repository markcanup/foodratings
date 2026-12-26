import { createElement } from 'react'

export default function ListStatus({ item, loading, error, count }) {
  if (loading) return createElement('p', { role: 'status' }, `Loading ${item}...`)
  if (error) return createElement('p', { role: 'alert' }, `Error loading ${item}. Please try again.`)
  if (count === 0) return createElement('p', null, `No matching ${item} found.`)
  return null
}
