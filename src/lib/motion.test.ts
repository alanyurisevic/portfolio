import { describe, expect, it } from 'vitest'
import { projects } from '../content/projects'
import { gsap, LAND, soft, span, wrap } from './motion'
import { matchRoute, routes } from '../routes'

describe('motion', () => {
  it('span clamps at both ends', () => { expect([span(-1, 0, 2), span(1, 0, 2), span(9, 0, 2)]).toEqual([0, .5, 1]) })
  it('land starts and ends exactly, with one small overshoot', () => {
    const v = Array.from({ length: 201 }, (_, i) => gsap.parseEase(LAND)(i / 200)), top = Math.max(...v)
    expect(v[0]).toBeCloseTo(0); expect(v[200]).toBeCloseTo(1); expect(top).toBeGreaterThan(1.01); expect(top).toBeLessThan(1.06)
    const peak = v.indexOf(top)
    expect(v.slice(peak).every((x, i, a) => !i || x <= a[i - 1])).toBe(true)
  })
  it('soft is flat at both ends', () => { expect(soft(.01)).toBeLessThan(.001); expect(soft(.99)).toBeGreaterThan(.999) })
  it('wrap works backwards', () => { expect(wrap(-10, 100)).toBe(90); expect(wrap(210, 100)).toBe(10) })
})
describe('content', () => {
  it('every project has its own page', () => {
    expect(new Set(projects.map(p => p.slug)).size).toBe(projects.length)
    for (const p of projects) expect(matchRoute(`/work/${p.slug}`).title).toContain(p.title)
    expect(routes.length).toBe(projects.length + 1)
  })
  it('unknown addresses get the not-found page', () => { expect(matchRoute('/nope/').path).toBe('/404') })
})
