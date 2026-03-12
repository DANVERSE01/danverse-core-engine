// Lightweight ID generator (nanoid-style without the dependency for offline use)
// When nanoid is available (after npm install), swap this for:
//   import { nanoid } from 'nanoid'
//   export const makeId = (prefix: string) => `${prefix}_${nanoid(8)}`

let counter = 0

export function makeId(prefix: string): string {
  counter++
  return `${prefix}_${Date.now().toString(36)}_${counter.toString(36)}`
}

export function makeNodeId(): string {
  return makeId('n')
}

export function makeEdgeId(): string {
  return makeId('e')
}

export function makeWorkspaceId(): string {
  return makeId('ws')
}
