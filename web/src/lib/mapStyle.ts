/** Built-in AMap JS API 2.0 styles (mapStyle: amap://styles/<id>). */
export const AMAP_STYLES = [
  { id: 'normal', label: '默认' },
  { id: 'whitesmoke', label: '远山黛' },
  { id: 'light', label: '月光银' },
  { id: 'fresh', label: '草色青' },
  { id: 'grey', label: '雅士灰' },
  { id: 'blue', label: '靛青蓝' },
  { id: 'dark', label: '幻影黑' },
  { id: 'darkblue', label: '极夜蓝' },
  { id: 'wine', label: '酱籽' },
  { id: 'graffiti', label: '涂鸦' },
  { id: 'macaron', label: '马卡龙' },
] as const

export type AmapStyle = (typeof AMAP_STYLES)[number]

export const MAP_STYLE_KEY = 'wa_map_style'
export const DEFAULT_MAP_STYLE: AmapStyle['id'] = 'normal'

/**
 * Keep the base map to background, roads and building footprints.
 * Dropping 'point' removes POI icons and their names at overview zooms;
 * `syncPoiVisibility` adds the layer back once the user zooms in.
 */
export const AMAP_BASE_FEATURES = ['bg', 'road', 'building'] as const

/** Full layer set, including POIs, used at street-level zoom. */
export const AMAP_DETAILED_FEATURES = ['bg', 'point', 'road', 'building'] as const

/** Zoom at which POI names/icons become useful instead of cluttering. */
export const AMAP_LABEL_MIN_ZOOM = 15

/**
 * Hide POI names/icons while the map shows a district/city overview, and
 * bring them back at street level. Road and district names stay visible
 * for orientation because AMap cannot toggle text independently of them.
 */
export function syncPoiVisibility(map: any, zoom: number): void {
  const detailed = Number.isFinite(zoom) && zoom >= AMAP_LABEL_MIN_ZOOM
  map.setFeatures?.(
    detailed ? [...AMAP_DETAILED_FEATURES] : [...AMAP_BASE_FEATURES],
  )
}

function storage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function readStoredMapStyle(): string {
  const stored = storage()?.getItem(MAP_STYLE_KEY)
  if (stored && AMAP_STYLES.some((item) => item.id === stored)) return stored
  return DEFAULT_MAP_STYLE
}

export function storeMapStyle(id: string): void {
  if (!AMAP_STYLES.some((item) => item.id === id)) return
  try {
    storage()?.setItem(MAP_STYLE_KEY, id)
  } catch {
    /* ignore quota/private-mode errors */
  }
}

/** Constructor options shared by the family map and the history map. */
export function baseMapOptions(styleId: string) {
  return {
    viewMode: '2D',
    mapStyle: `amap://styles/${styleId}`,
    // Road and district names remain for orientation; POIs are toggled by
    // syncPoiVisibility() as the zoom changes.
    features: [...AMAP_BASE_FEATURES],
    showLabel: true,
    resizeEnable: true,
  }
}
