// 3D globe of the world's large optical telescopes, rendered with globe.gl (three.js).
// Used by index.jsx, which loads this file lazily so three.js is only downloaded on this page.
//
// createTelescopeGlobe(container, data, options) -> { setShowPlanned, select, destroy }
//   container : the DOM element to draw into (the globe fills it and follows its size)
//   data      : contents of telescope_sites.json ({ sites, planned })
//   options   : { earthImageUrl, onSelect(itemOrNull) }

import Globe from 'globe.gl'

// ---- All visual settings in one place ----
export const CONFIG = {
  spikeColor: '#ffffff',                    // operational sites (one spike per site)
  ghostColor: 'rgba(255, 143, 208, 0.35)',  // under construction: translucent soft magenta (#ff8fd0)
  spikeRadius: 0.45,                        // degrees
  ghostRadius: 0.8,                         // degrees; wider than spikes so they enclose them
  maxAltitude: 0.5,                         // height of the tallest visible column, in Earth radii
  minAltitude: 0.004,                       // so the smallest sites remain visible
  rescaleMs: 1200,                          // animated rescale when the toggle changes
  atmosphereColor: '#9cc9ff',
  atmosphereAltitude: 0.15,
  startView: { lat: 12, lng: -100, altitude: 2.3 },
  // Narrow frames (phones): start further out so the whole globe and its columns fit across the width
  // (the globe plus this margin, in Earth radii, fits from the centre to each side)
  fitHalfWidth: 1.6,
  flyToAltitude: 1.0,
  flyToOffset: { lat: -9, lng: 11 },        // camera stops a bit SE of the site: columns seen at an angle, site left of the panel
  flyMs: 1500,
  minZoomAltitude: 0.3,                     // closest zoom (camera height in Earth radii); closer and the 8192 px Earth image gets blurry
  autoRotateSpeed: 0.35,                    // degrees per frame-ish (OrbitControls units)
  resumeRotationAfterMs: 8000,              // idle time before auto-rotation resumes
  starCount: 6000,
  labelAllSites: true,                      // false = only label sites with a >= 8 m telescope
  // Narrow frames (phones): only the sites with a >= 8 m telescope are labelled (the others overlap),
  // until the camera is closer than this (Earth radii above the surface), e.g. after tapping a site
  narrowWidth: 640,                         // px; same breakpoint as telescopes-globe.css
  allLabelsBelowAltitude: 1.3,
  // label names are set in Telescopes_on_Earth/export_globe_data.ipynb (LABELS)
  labelGap: 10,                             // px from the spike tip to the label's left edge
  // Labels of sites that sit almost on top of each other are moved apart by [dx, dy] px
  // (dy = label centre below the spike tip; negative = up) and get a thin leader line back to the spike.
  // Ordered by column height, tallest highest: tall columns' tips appear higher on screen,
  // so the labels stay in the same order from every viewing angle.
  labelOffsets: {
    'Cerro Pachón': [18, -30],
    'Las Campanas': [18, -10],
    'La Silla': [18, 8],
    'Cerro Tololo': [18, 25],
  },
}


export function createTelescopeGlobe(container, data, { earthImageUrl, onSelect = () => {} } = {}) {
  const sites = data.sites.map((d) => ({ ...d, kind: 'site' }))
  const planned = data.planned.map((d) => ({ ...d, kind: 'planned' }))
  const maxSiteArea = Math.max(...sites.map((d) => d.collectingArea))
  const maxAllArea = Math.max(maxSiteArea, ...planned.map((d) => d.collectingArea))

  let showPlanned = false
  let selected = null
  let resumeTimer = null
  let dampingTimer = null

  const altitudeOf = (d) => {
    const scaleMax = showPlanned ? maxAllArea : maxSiteArea
    return Math.max(CONFIG.minAltitude, (CONFIG.maxAltitude * d.collectingArea) / scaleMax)
  }

  const globe = new Globe(container, { animateIn: true })
    .width(container.clientWidth)
    .height(container.clientHeight)
    .backgroundColor('#000000')
    .backgroundImageUrl(makeStarfield(CONFIG.starCount))
    .globeImageUrl(earthImageUrl)
    .showAtmosphere(true)
    .atmosphereColor(CONFIG.atmosphereColor)
    .atmosphereAltitude(CONFIG.atmosphereAltitude)
    // Columns: white spikes for sites, translucent magenta ghosts for planned telescopes
    .pointsMerge(false) // needed for per-column hover/click
    .pointResolution(16)
    .pointsTransitionDuration(CONFIG.rescaleMs)
    .pointColor((d) => (d.kind === 'site' ? CONFIG.spikeColor : CONFIG.ghostColor))
    .pointRadius((d) => (d.kind === 'site' ? CONFIG.spikeRadius : CONFIG.ghostRadius))
    .pointAltitude(altitudeOf)
    .pointLabel((d) => `<div class="tg-tooltip">${escapeHtml(d.name)}</div>`)
    .onPointClick((d) => select(d))
    .onGlobeClick(() => select(null))
    .showPointerCursor((type) => type === 'point')
    // Permanent labels (HTML) for the larger sites, at the top of their spike
    .htmlElement((d) => makeLabel(d))
    .htmlAltitude((d) => altitudeOf(d) + 0.01)
    .htmlTransitionDuration(CONFIG.rescaleMs)
    .htmlElementVisibilityModifier((el, isVisible) => {
      el.style.opacity = isVisible ? 1 : 0
      el.querySelector('.tg-label').style.pointerEvents = isVisible ? 'auto' : 'none'
    })

  const majorSites = sites.filter((d) => d.major)
  let labelled = null
  globe.pointOfView(startView()) // after the globe exists: the start view depends on its camera
  globe.onZoom(() => updateLabels())
  render()

  function isNarrow() {
    return container.clientWidth < CONFIG.narrowWidth
  }

  // Start view, moved out on narrow frames so the globe fits across the width
  function startView() {
    const aspect = container.clientWidth / Math.max(1, container.clientHeight)
    const halfFov = ((globe.camera().fov / 2) * Math.PI) / 180
    const fitAltitude = CONFIG.fitHalfWidth / (Math.tan(halfFov) * aspect) - 1
    return { ...CONFIG.startView, altitude: Math.max(CONFIG.startView.altitude, fitAltitude) }
  }

  // Which sites get a label: all, or on narrow frames only the major ones until zoomed in
  function updateLabels() {
    const all = CONFIG.labelAllSites && (!isNarrow() || globe.pointOfView().altitude < CONFIG.allLabelsBelowAltitude)
    const next = all ? sites : majorSites
    if (next === labelled) return
    labelled = next
    globe.htmlElementsData(labelled).htmlAltitude((d) => altitudeOf(d) + 0.01)
  }

  function render() {
    globe.pointsData(showPlanned ? [...sites, ...planned] : sites)
    // re-setting the accessors makes globe.gl animate existing columns/labels to their new heights
    globe.pointAltitude(altitudeOf)
    labelled = null
    updateLabels()
  }

  // globe.gl places the element it is given at the spike tip and overwrites that element's
  // transform every frame, so the label button sits inside a zero-size anchor and is offset there.
  function makeLabel(d) {
    const anchor = document.createElement('div')
    anchor.className = 'tg-label-anchor'
    const offset = CONFIG.labelOffsets[d.label]
    const [dx, dy] = offset ?? [CONFIG.labelGap, 0]

    if (offset) {
      const line = document.createElement('div')
      line.className = 'tg-leader'
      line.style.width = `${Math.hypot(dx, dy)}px`
      line.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`
      anchor.append(line)
    }

    const el = document.createElement('button')
    el.type = 'button'
    el.className = d.major ? 'tg-label' : 'tg-label tg-label-minor' // smaller sites: smaller, dimmer label
    el.textContent = d.label
    el.style.left = `${dx}px`
    el.style.top = `${dy}px`
    // Keep the press away from globe.gl: otherwise it also treats it as a click on whatever lies
    // behind the label (the globe, which closes the panel again, or another site's column)
    el.addEventListener('pointerdown', (e) => e.stopPropagation())
    el.addEventListener('click', (e) => {
      e.stopPropagation()
      select(d)
    })
    anchor.append(el)
    return anchor
  }

  // ---- Auto-rotation: slow spin, paused while the reader interacts or a site is selected ----
  const controls = globe.controls()
  controls.autoRotate = true
  controls.autoRotateSpeed = CONFIG.autoRotateSpeed
  controls.enableZoom = false // the page scrolls normally until the reader clicks into the globe
  controls.minDistance = globe.getGlobeRadius() * (1 + CONFIG.minZoomAltitude)

  // Sharper Earth image when seen at an angle (towards the edge of the globe)
  globe.onGlobeReady(() => {
    const map = globe.globeMaterial().map
    if (map) {
      map.anisotropy = globe.renderer().capabilities.getMaxAnisotropy()
      map.needsUpdate = true
    }
  })

  const onControlStart = () => {
    controls.autoRotate = false
    clearTimeout(resumeTimer)
  }
  const onControlEnd = () => scheduleResume()
  controls.addEventListener('start', onControlStart)
  controls.addEventListener('end', onControlEnd)

  function scheduleResume() {
    clearTimeout(resumeTimer)
    if (selected) return
    resumeTimer = setTimeout(() => {
      if (!selected) controls.autoRotate = true
    }, CONFIG.resumeRotationAfterMs)
  }

  // Scroll-wheel zoom only after clicking into the globe, so it doesn't hijack page scrolling
  const enableZoom = () => (controls.enableZoom = true)
  const disableZoom = () => (controls.enableZoom = false)
  container.addEventListener('pointerdown', enableZoom)
  container.addEventListener('pointerleave', disableZoom)

  // ---- Follow the container's size ----
  const resizeObserver = new ResizeObserver(() => {
    globe.width(container.clientWidth).height(container.clientHeight)
    updateLabels()
  })
  resizeObserver.observe(container)

  function select(d) {
    selected = d
    onSelect(d)
    if (d) {
      controls.autoRotate = false
      clearTimeout(resumeTimer)
      // Drop any leftover drag momentum, so it doesn't fight the fly-to animation (causes a jittery flicker)
      clearTimeout(dampingTimer)
      controls.enableDamping = false
      dampingTimer = setTimeout(() => (controls.enableDamping = true), CONFIG.flyMs + 50)
      globe.pointOfView(
        { lat: d.lat + CONFIG.flyToOffset.lat, lng: d.lng + CONFIG.flyToOffset.lng, altitude: CONFIG.flyToAltitude },
        CONFIG.flyMs,
      )
    } else {
      scheduleResume()
    }
  }

  return {
    setShowPlanned(value) {
      if (value === showPlanned) return
      showPlanned = value
      if (!value && selected?.kind === 'planned') select(null)
      render()
    },
    select,
    destroy() {
      clearTimeout(resumeTimer)
      clearTimeout(dampingTimer)
      resizeObserver.disconnect()
      container.removeEventListener('pointerdown', enableZoom)
      container.removeEventListener('pointerleave', disableZoom)
      controls.removeEventListener('start', onControlStart)
      controls.removeEventListener('end', onControlEnd)
      globe.pauseAnimation()
      const renderer = globe.renderer()
      globe._destructor()
      renderer.dispose()
      renderer.forceContextLoss()
      container.replaceChildren()
    },
  }
}

// Equirectangular starfield drawn on a canvas (no external image needed).
// Seeded, so the sky looks the same on every visit.
function makeStarfield(count) {
  const w = 8192 // large, because the sky image is stretched over a big sphere
  const h = 4096
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  let seed = 42
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const tints = ['255,255,255', '255,244,232', '232,240,255', '255,236,214']
  for (let i = 0; i < count; i++) {
    const x = rand() * w
    // uniform on the sphere: more stars near the "equator" rows of the image
    const y = (Math.acos(2 * rand() - 1) / Math.PI) * h
    const b = rand() ** 3 // mostly faint, a few bright
    const r = 0.6 + b * 1.6
    ctx.fillStyle = `rgba(${tints[Math.floor(rand() * tints.length)]},${0.25 + 0.75 * b})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  return canvas.toDataURL('image/png')
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}
