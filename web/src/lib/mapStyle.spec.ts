import { describe, expect, it } from 'vitest'
import {
  AMAP_BASE_FEATURES,
  AMAP_LABEL_MIN_ZOOM,
  AMAP_STYLES,
  DEFAULT_MAP_STYLE,
  MAP_STYLE_KEY,
  baseMapOptions,
  readStoredMapStyle,
  storeMapStyle,
  syncPoiVisibility,
} from './mapStyle'

describe('map style preference', () => {
  it('defaults to the normal AMap theme', () => {
    expect(DEFAULT_MAP_STYLE).toBe('normal')
    expect(AMAP_STYLES[0]?.id).toBe('normal')
    expect(readStoredMapStyle()).toBe('normal')
  })

  it('returns a stored valid style', () => {
    window.localStorage.setItem(MAP_STYLE_KEY, 'darkblue')
    expect(readStoredMapStyle()).toBe('darkblue')
  })

  it('ignores unknown stored styles', () => {
    window.localStorage.setItem(MAP_STYLE_KEY, 'not-a-style')
    expect(readStoredMapStyle()).toBe('normal')
  })

  it('stores a valid style and ignores invalid ids', () => {
    storeMapStyle('wine')
    expect(window.localStorage.getItem(MAP_STYLE_KEY)).toBe('wine')
    storeMapStyle('not-a-style')
    expect(window.localStorage.getItem(MAP_STYLE_KEY)).toBe('wine')
  })

  it('starts with road labels but without POIs', () => {
    const options = baseMapOptions('normal')
    expect(options.mapStyle).toBe('amap://styles/normal')
    expect(options.showLabel).toBe(true)
    expect(options.features).toEqual(['bg', 'road', 'building'])
    expect(options.features).not.toContain('point')
    expect(AMAP_BASE_FEATURES).toEqual(['bg', 'road', 'building'])
  })

  it('shows POIs again once the map is zoomed in', () => {
    const calls: string[][] = []
    const map = {
      setFeatures: (features: string[]) => calls.push(features),
    }
    syncPoiVisibility(map, 13.2)
    syncPoiVisibility(map, AMAP_LABEL_MIN_ZOOM - 0.1)
    syncPoiVisibility(map, AMAP_LABEL_MIN_ZOOM)
    expect(calls).toEqual([
      ['bg', 'road', 'building'],
      ['bg', 'road', 'building'],
      ['bg', 'point', 'road', 'building'],
    ])
  })
})
