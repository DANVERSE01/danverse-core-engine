import { describe, it, expect } from 'vitest'
import { clamp, portPosition, bezierPath, bezierMidpoint, canPortsConnect, sanitiseLabel } from '../geometry'
import type { CanvasNode } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// clamp
// ─────────────────────────────────────────────────────────────────────────────
describe('clamp', () => {
  it('clamps below min', () => expect(clamp(-5, 0, 10)).toBe(0))
  it('clamps above max', () => expect(clamp(15, 0, 10)).toBe(10))
  it('passes through midrange', () => expect(clamp(5, 0, 10)).toBe(5))
  it('handles equal min/max', () => expect(clamp(7, 5, 5)).toBe(5))
})

// ─────────────────────────────────────────────────────────────────────────────
// portPosition
// ─────────────────────────────────────────────────────────────────────────────

const outputNode: CanvasNode = {
  id: 'n1', type: 'output', x: 100, y: 200, width: 200, height: 110,
  data: { kind: 'output', title: 'Out', content: '', tags: [], format: 'text' },
}

const logicNode: CanvasNode = {
  id: 'n2', type: 'logic', x: 0, y: 0, width: 220, height: 130,
  data: { kind: 'logic', title: 'L', content: '', tags: [], operation: '' },
}

describe('portPosition', () => {
  it('returns right edge for output port', () => {
    // 'result' is the output port of a logic node
    const pos = portPosition(logicNode, 'result', true)
    expect(pos.x).toBe(logicNode.x + (logicNode.width ?? 220))
  })

  it('returns left edge for input port', () => {
    // 'data' is the input port of an output node
    const pos = portPosition(outputNode, 'data', false)
    expect(pos.x).toBe(outputNode.x)
  })

  // B-02: unknown portId must return the node's horizontal mid-point, not NaN
  it('B-02: returns mid-point for unknown portId (empty string)', () => {
    const pos = portPosition(outputNode, '', false)
    expect(pos.x).toBe(outputNode.x)
    expect(pos.y).toBe(outputNode.y + (outputNode.height ?? 110) / 2)
    expect(Number.isFinite(pos.y)).toBe(true)
  })

  it('B-02: returns mid-point for completely unknown portId', () => {
    const pos = portPosition(outputNode, 'nonexistent', false)
    expect(Number.isFinite(pos.x)).toBe(true)
    expect(Number.isFinite(pos.y)).toBe(true)
  })

  it('places port y strictly between header and bottom', () => {
    const HEADER = 40
    const pos = portPosition(logicNode, 'a', false)
    expect(pos.y).toBeGreaterThan(logicNode.y + HEADER)
    expect(pos.y).toBeLessThan(logicNode.y + (logicNode.height ?? 130))
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// bezierPath
// ─────────────────────────────────────────────────────────────────────────────
describe('bezierPath', () => {
  it('starts with M and contains C', () => {
    const p = bezierPath(0, 0, 100, 100)
    expect(p).toMatch(/^M0,0/)
    expect(p).toContain('C')
  })

  it('produces a finite numeric path', () => {
    const p = bezierPath(10, 20, 300, 400)
    expect(p).not.toContain('NaN')
    expect(p).not.toContain('Infinity')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// bezierMidpoint
// ─────────────────────────────────────────────────────────────────────────────
describe('bezierMidpoint', () => {
  it('returns finite x and y', () => {
    const m = bezierMidpoint(0, 0, 100, 100)
    expect(Number.isFinite(m.x)).toBe(true)
    expect(Number.isFinite(m.y)).toBe(true)
  })

  it('midpoint is roughly between the two endpoints', () => {
    const m = bezierMidpoint(0, 0, 200, 200)
    expect(m.x).toBeGreaterThan(0)
    expect(m.x).toBeLessThan(200)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// canPortsConnect
// ─────────────────────────────────────────────────────────────────────────────
describe('canPortsConnect', () => {
  it('text → text allowed', () => expect(canPortsConnect('text', 'text')).toBe(true))
  it('text → image rejected', () => expect(canPortsConnect('text', 'image')).toBe(false))
  it('any → image allowed', () => expect(canPortsConnect('any', 'image')).toBe(true))
  it('text → any allowed', () => expect(canPortsConnect('text', 'any')).toBe(true))
  it('any → any allowed', () => expect(canPortsConnect('any', 'any')).toBe(true))
})

// ─────────────────────────────────────────────────────────────────────────────
// sanitiseLabel (B-10)
// ─────────────────────────────────────────────────────────────────────────────
describe('sanitiseLabel', () => {
  it('escapes ampersands', () => expect(sanitiseLabel('a & b')).toBe('a &amp; b'))
  it('escapes angle brackets', () => expect(sanitiseLabel('<script>')).toBe('&lt;script&gt;'))
  it('escapes double quotes', () => expect(sanitiseLabel('"hello"')).toBe('&quot;hello&quot;'))
  it('escapes single quotes', () => expect(sanitiseLabel("it's")).toBe("it&#39;s"))
  it('leaves plain text untouched', () => expect(sanitiseLabel('hello world')).toBe('hello world'))
  it('handles empty string', () => expect(sanitiseLabel('')).toBe(''))
})
