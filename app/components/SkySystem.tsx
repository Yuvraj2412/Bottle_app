'use client'

import { useState, useEffect } from 'react'

export type SkyPeriod = 'night' | 'dawn' | 'morning' | 'midday' | 'golden' | 'sunset'
export type TimeMode = 'live'

export type SkyTheme = {
  hour: number
  period: SkyPeriod
  periodLabel: string
  // Sky & atmosphere
  skyTop: string
  skyMid: string
  skyHorizon: string
  horizonGlow: string
  horizonGlowOpacity: number
  // Ocean
  seaHorizon: string
  seaMid: string
  seaDeep: string
  seaCrest: string
  seaGlitter: string
  seaGlitterOpacity: number
  // Clouds & stars
  cloudLit: string
  cloudMid: string
  cloudShadow: string
  cloudOpacity: number
  starOpacity: number
  // Sun & Moon
  sunOpacity: number
  sunCore: string
  sunEdge: string
  sunHalo: string
  sunX: number // % across viewport
  sunY: number // % from top (horizon = 38.26)
  moonOpacity: number
  moonX: number
  moonY: number
  // Ambient lighting on land, trees, lights
  lightOpacity: number
  campfireGlow: number
  bioluminescence: number
  birdOpacity: number
  birdColor: string
  mistOpacity: number
  mountainFar: string
  mountainMid: string
  mountainNear: string
  pineLit: string
  pineMid: string
  pineShadow: string
  sandLit: string
  sandMid: string
  sandWet: string
  grassLit: string
  grassMid: string
  grassShadow: string
  foliageLit: string
  foliageDark: string
  dockTint: string
}

type Keyframe = {
  hour: number
  skyTop: string
  skyMid: string
  skyHorizon: string
  horizonGlow: string
  horizonGlowOpacity: number
  seaHorizon: string
  seaMid: string
  seaDeep: string
  seaCrest: string
  seaGlitter: string
  seaGlitterOpacity: number
  cloudLit: string
  cloudMid: string
  cloudShadow: string
  cloudOpacity: number
  starOpacity: number
  sunOpacity: number
  sunCore: string
  sunEdge: string
  sunHalo: string
  moonOpacity: number
  lightOpacity: number
  campfireGlow: number
  bioluminescence: number
  birdOpacity: number
  birdColor: string
  mistOpacity: number
  mountainFar: string
  mountainMid: string
  mountainNear: string
  pineLit: string
  pineMid: string
  pineShadow: string
  sandLit: string
  sandMid: string
  sandWet: string
  grassLit: string
  grassMid: string
  grassShadow: string
  foliageLit: string
  foliageDark: string
  dockTint: string
}

const KEYFRAMES: Keyframe[] = [
  {
    // 00:00 — Midnight (matching 2nd reference artwork)
    hour: 0,
    skyTop: '#08182C', skyMid: '#0E243E', skyHorizon: '#173657',
    horizonGlow: '#2A557A', horizonGlowOpacity: 0.18,
    seaHorizon: '#1D5E86', seaMid: '#0E4167', seaDeep: '#062642',
    seaCrest: '#2E759E', seaGlitter: '#DCEBFF', seaGlitterOpacity: 0.48,
    cloudLit: '#223B58', cloudMid: '#182E49', cloudShadow: '#0D1E33', cloudOpacity: 0.85,
    starOpacity: 0.95,
    sunOpacity: 0, sunCore: '#FFF8E0', sunEdge: '#FFAA44', sunHalo: '#FF8833',
    moonOpacity: 1,
    lightOpacity: 1, campfireGlow: 1, bioluminescence: 1,
    birdOpacity: 0, birdColor: '#1B2D45', mistOpacity: 0.15,
    mountainFar: '#0C1F34', mountainMid: '#0A1A2D', mountainNear: '#071321',
    pineLit: '#1B492C', pineMid: '#133820', pineShadow: '#0C2515',
    sandLit: '#BA8958', sandMid: '#9B6E43', sandWet: '#6D4B2C',
    grassLit: '#325E32', grassMid: '#224727', grassShadow: '#15311B',
    foliageLit: '#163D27', foliageDark: '#0C2418', dockTint: '#000000',
  },
  {
    // 04:50 — Deep Pre-Dawn
    hour: 4.8,
    skyTop: '#0B1C34', skyMid: '#1B2E4E', skyHorizon: '#3B3C5C',
    horizonGlow: '#78516B', horizonGlowOpacity: 0.35,
    seaHorizon: '#235275', seaMid: '#113A5B', seaDeep: '#08233C',
    seaCrest: '#41708F', seaGlitter: '#E8C5B8', seaGlitterOpacity: 0.42,
    cloudLit: '#4C4A6B', cloudMid: '#2D3754', cloudShadow: '#18233A', cloudOpacity: 0.88,
    starOpacity: 0.65,
    sunOpacity: 0.05, sunCore: '#FFF0C2', sunEdge: '#FF944D', sunHalo: '#FF6B4A',
    moonOpacity: 0.65,
    lightOpacity: 0.92, campfireGlow: 0.95, bioluminescence: 0.85,
    birdOpacity: 0.15, birdColor: '#2B2B42', mistOpacity: 0.28,
    mountainFar: '#162742', mountainMid: '#112036', mountainNear: '#0B1626',
    pineLit: '#1E4C2F', pineMid: '#163A23', pineShadow: '#0E2717',
    sandLit: '#BA8B5E', sandMid: '#9B6F46', sandWet: '#6F4C2F',
    grassLit: '#346134', grassMid: '#254A28', grassShadow: '#17331C',
    foliageLit: '#194029', foliageDark: '#0D2619', dockTint: '#0A080C',
  },
  {
    // 05:75 — Early Rose-Gold Dawn
    hour: 5.75,
    skyTop: '#162E52', skyMid: '#4E476A', skyHorizon: '#CC7159',
    horizonGlow: '#FFAA64', horizonGlowOpacity: 0.72,
    seaHorizon: '#426D85', seaMid: '#1E4F6F', seaDeep: '#0D2F4C',
    seaCrest: '#8B7F87', seaGlitter: '#FFD396', seaGlitterOpacity: 0.85,
    cloudLit: '#F2A379', cloudMid: '#8F6A7A', cloudShadow: '#453F5E', cloudOpacity: 0.9,
    starOpacity: 0.22,
    sunOpacity: 0.75, sunCore: '#FFF6D6', sunEdge: '#FF9142', sunHalo: '#FF7038',
    moonOpacity: 0,
    lightOpacity: 0.72, campfireGlow: 0.85, bioluminescence: 0.52,
    birdOpacity: 0.65, birdColor: '#3D2B3D', mistOpacity: 0.42,
    mountainFar: '#273554', mountainMid: '#1D2944', mountainNear: '#131D32',
    pineLit: '#275938', pineMid: '#1B442A', pineShadow: '#112E1D',
    sandLit: '#CC996A', sandMid: '#AA794E', sandWet: '#7A5435',
    grassLit: '#3D6E38', grassMid: '#2D542B', grassShadow: '#1C3A1E',
    foliageLit: '#1F4B2F', foliageDark: '#122E1E', dockTint: '#22140D',
  },
  {
    // 06:35 — Golden Sunrise (Default right now)
    hour: 6.35,
    skyTop: '#244A78', skyMid: '#856B7E', skyHorizon: '#F49D62',
    horizonGlow: '#FFD57E', horizonGlowOpacity: 0.88,
    seaHorizon: '#5C859C', seaMid: '#2B6180', seaDeep: '#133C59',
    seaCrest: '#D6A684', seaGlitter: '#FFE39E', seaGlitterOpacity: 0.98,
    cloudLit: '#FFD7A3', cloudMid: '#D4958A', cloudShadow: '#735D73', cloudOpacity: 0.92,
    starOpacity: 0.04,
    sunOpacity: 1, sunCore: '#FFFBE6', sunEdge: '#FFB04A', sunHalo: '#FF8C3A',
    moonOpacity: 0,
    lightOpacity: 0.42, campfireGlow: 0.72, bioluminescence: 0.25,
    birdOpacity: 0.85, birdColor: '#48353B', mistOpacity: 0.38,
    mountainFar: '#394666', mountainMid: '#293652', mountainNear: '#1C263D',
    pineLit: '#326A41', pineMid: '#225030', pineShadow: '#163721',
    sandLit: '#DBAA77', sandMid: '#B88759', sandWet: '#875F3B',
    grassLit: '#4C8240', grassMid: '#376431', grassShadow: '#234423',
    foliageLit: '#275936', foliageDark: '#173823', dockTint: '#2D1A0E',
  },
  {
    // 08:30 — Crisp Morning
    hour: 8.3,
    skyTop: '#2E76B2', skyMid: '#68ACD8', skyHorizon: '#B8DFF2',
    horizonGlow: '#FFF0CC', horizonGlowOpacity: 0.45,
    seaHorizon: '#4294AF', seaMid: '#246D8A', seaDeep: '#134963',
    seaCrest: '#A5DCE6', seaGlitter: '#FFF9DE', seaGlitterOpacity: 0.85,
    cloudLit: '#FFFFFF', cloudMid: '#EBF4FA', cloudShadow: '#BDD3E3', cloudOpacity: 0.95,
    starOpacity: 0,
    sunOpacity: 1, sunCore: '#FFFFF0', sunEdge: '#FFE38A', sunHalo: '#FFD060',
    moonOpacity: 0,
    lightOpacity: 0.05, campfireGlow: 0.48, bioluminescence: 0.06,
    birdOpacity: 0.9, birdColor: '#455466', mistOpacity: 0.16,
    mountainFar: '#4E7292', mountainMid: '#3A5A78', mountainNear: '#294560',
    pineLit: '#3D7E4A', pineMid: '#2B6137', pineShadow: '#1B4425',
    sandLit: '#E5BB88', sandMid: '#C49766', sandWet: '#926B44',
    grassLit: '#5B9648', grassMid: '#447837', grassShadow: '#2C5327',
    foliageLit: '#2E6A3D', foliageDark: '#1B4529', dockTint: '#362212',
  },
  {
    // 13:00 — Bright Midday
    hour: 13,
    skyTop: '#236DAA', skyMid: '#56A2D6', skyHorizon: '#A6D7EE',
    horizonGlow: '#EBF8FF', horizonGlowOpacity: 0.35,
    seaHorizon: '#3B94B0', seaMid: '#206C8A', seaDeep: '#104661',
    seaCrest: '#A2DEE8', seaGlitter: '#FFFFFF', seaGlitterOpacity: 0.88,
    cloudLit: '#FFFFFF', cloudMid: '#F0F7FC', cloudShadow: '#C2D7E8', cloudOpacity: 0.95,
    starOpacity: 0,
    sunOpacity: 1, sunCore: '#FFFFFF', sunEdge: '#FFF0A8', sunHalo: '#FFE070',
    moonOpacity: 0,
    lightOpacity: 0, campfireGlow: 0.4, bioluminescence: 0.02,
    birdOpacity: 0.85, birdColor: '#3E4D5E', mistOpacity: 0.08,
    mountainFar: '#527796', mountainMid: '#3D5F7D', mountainNear: '#2B4963',
    pineLit: '#3F824C', pineMid: '#2C6538', pineShadow: '#1C4726',
    sandLit: '#E8C08E', sandMid: '#C79B6B', sandWet: '#956E47',
    grassLit: '#5E9B4A', grassMid: '#467D38', grassShadow: '#2E5728',
    foliageLit: '#306E40', foliageDark: '#1D482A', dockTint: '#3A2414',
  },
  {
    // 16:80 — Warm Golden Hour
    hour: 16.8,
    skyTop: '#26588C', skyMid: '#80879E', skyHorizon: '#EEAD6E',
    horizonGlow: '#FFD080', horizonGlowOpacity: 0.72,
    seaHorizon: '#4B829B', seaMid: '#245B78', seaDeep: '#103752',
    seaCrest: '#E0BA8E', seaGlitter: '#FFE3A0', seaGlitterOpacity: 0.95,
    cloudLit: '#FFE3B0', cloudMid: '#E3B49C', cloudShadow: '#887482', cloudOpacity: 0.92,
    starOpacity: 0,
    sunOpacity: 1, sunCore: '#FFF8DF', sunEdge: '#FFB44E', sunHalo: '#FF8D38',
    moonOpacity: 0,
    lightOpacity: 0.25, campfireGlow: 0.68, bioluminescence: 0.15,
    birdOpacity: 0.95, birdColor: '#4D3B3D', mistOpacity: 0.24,
    mountainFar: '#3F516E', mountainMid: '#2E3D59', mountainNear: '#1F2C42',
    pineLit: '#387242', pineMid: '#275632', pineShadow: '#193B22',
    sandLit: '#DFB07A', sandMid: '#BD8C5C', sandWet: '#8C623D',
    grassLit: '#51873E', grassMid: '#3C6930', grassShadow: '#274922',
    foliageLit: '#2A5E36', foliageDark: '#183C23', dockTint: '#301C0E',
  },
  {
    // 18:20 — Blazing Sunset
    hour: 18.2,
    skyTop: '#16284C', skyMid: '#7C405E', skyHorizon: '#E86E42',
    horizonGlow: '#FFB05E', horizonGlowOpacity: 0.92,
    seaHorizon: '#4D617C', seaMid: '#224766', seaDeep: '#0D2944',
    seaCrest: '#DB8A6B', seaGlitter: '#FFBE73', seaGlitterOpacity: 0.98,
    cloudLit: '#FFB478', cloudMid: '#B85C68', cloudShadow: '#4E314D', cloudOpacity: 0.92,
    starOpacity: 0.22,
    sunOpacity: 0.95, sunCore: '#FFF1BF', sunEdge: '#FF7833', sunHalo: '#FF4F28',
    moonOpacity: 0.12,
    lightOpacity: 0.78, campfireGlow: 0.9, bioluminescence: 0.58,
    birdOpacity: 0.75, birdColor: '#362133', mistOpacity: 0.34,
    mountainFar: '#272B47', mountainMid: '#1C213B', mountainNear: '#12182C',
    pineLit: '#275636', pineMid: '#1C4128', pineShadow: '#112B1B',
    sandLit: '#CF9666', sandMid: '#AC764C', sandWet: '#7A5134',
    grassLit: '#3C6C36', grassMid: '#2C5229', grassShadow: '#1B371D',
    foliageLit: '#1E482D', foliageDark: '#102B1C', dockTint: '#22130B',
  },
  {
    // 19:20 — Deep Twilight / Blue Hour
    hour: 19.2,
    skyTop: '#0B1C34', skyMid: '#1D2F50', skyHorizon: '#4B3E61',
    horizonGlow: '#915868', horizonGlowOpacity: 0.42,
    seaHorizon: '#255B7E', seaMid: '#123F61', seaDeep: '#082540',
    seaCrest: '#4B7496', seaGlitter: '#DFD2E6', seaGlitterOpacity: 0.58,
    cloudLit: '#4C4A6B', cloudMid: '#2D3654', cloudShadow: '#162138', cloudOpacity: 0.88,
    starOpacity: 0.72,
    sunOpacity: 0.12, sunCore: '#FFE0A3', sunEdge: '#FF7040', sunHalo: '#E04838',
    moonOpacity: 0.78,
    lightOpacity: 0.95, campfireGlow: 0.98, bioluminescence: 0.88,
    birdOpacity: 0.2, birdColor: '#1E2538', mistOpacity: 0.22,
    mountainFar: '#14233C', mountainMid: '#0F1C31', mountainNear: '#091423',
    pineLit: '#1E4B2E', pineMid: '#153A22', pineShadow: '#0D2617',
    sandLit: '#BD8B5B', sandMid: '#9E7045', sandWet: '#6E4C2E',
    grassLit: '#346033', grassMid: '#244927', grassShadow: '#16321B',
    foliageLit: '#183E28', foliageDark: '#0D2518', dockTint: '#0A080C',
  },
  {
    // 20:50 — Starry Midnight
    hour: 20.5,
    skyTop: '#08182C', skyMid: '#0E243E', skyHorizon: '#173657',
    horizonGlow: '#2A557A', horizonGlowOpacity: 0.18,
    seaHorizon: '#1D5E86', seaMid: '#0E4167', seaDeep: '#062642',
    seaCrest: '#2E759E', seaGlitter: '#DCEBFF', seaGlitterOpacity: 0.48,
    cloudLit: '#223B58', cloudMid: '#182E49', cloudShadow: '#0D1E33', cloudOpacity: 0.85,
    starOpacity: 0.95,
    sunOpacity: 0, sunCore: '#FFF8E0', sunEdge: '#FFAA44', sunHalo: '#FF8833',
    moonOpacity: 1,
    lightOpacity: 1, campfireGlow: 1, bioluminescence: 1,
    birdOpacity: 0, birdColor: '#1B2D45', mistOpacity: 0.15,
    mountainFar: '#0C1F34', mountainMid: '#0A1A2D', mountainNear: '#071321',
    pineLit: '#1B492C', pineMid: '#133820', pineShadow: '#0C2515',
    sandLit: '#BA8958', sandMid: '#9B6E43', sandWet: '#6D4B2C',
    grassLit: '#325E32', grassMid: '#224727', grassShadow: '#15311B',
    foliageLit: '#163D27', foliageDark: '#0C2418', dockTint: '#000000',
  },
  {
    // 24:00 — Wrap to Midnight
    hour: 24,
    skyTop: '#08182C', skyMid: '#0E243E', skyHorizon: '#173657',
    horizonGlow: '#2A557A', horizonGlowOpacity: 0.18,
    seaHorizon: '#1D5E86', seaMid: '#0E4167', seaDeep: '#062642',
    seaCrest: '#2E759E', seaGlitter: '#DCEBFF', seaGlitterOpacity: 0.48,
    cloudLit: '#223B58', cloudMid: '#182E49', cloudShadow: '#0D1E33', cloudOpacity: 0.85,
    starOpacity: 0.95,
    sunOpacity: 0, sunCore: '#FFF8E0', sunEdge: '#FFAA44', sunHalo: '#FF8833',
    moonOpacity: 1,
    lightOpacity: 1, campfireGlow: 1, bioluminescence: 1,
    birdOpacity: 0, birdColor: '#1B2D45', mistOpacity: 0.15,
    mountainFar: '#0C1F34', mountainMid: '#0A1A2D', mountainNear: '#071321',
    pineLit: '#1B492C', pineMid: '#133820', pineShadow: '#0C2515',
    sandLit: '#BA8958', sandMid: '#9B6E43', sandWet: '#6D4B2C',
    grassLit: '#325E32', grassMid: '#224727', grassShadow: '#15311B',
    foliageLit: '#163D27', foliageDark: '#0C2418', dockTint: '#000000',
  },
]

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const n = parseInt(clean, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const bl = Math.round(b1 + (b2 - b1) * t)
  return `rgb(${r}, ${g}, ${bl})`
}

function round3(val: number): number {
  return Math.round(val * 1000) / 1000
}

function lerpNum(a: number, b: number, t: number): number {
  return round3(a + (b - a) * t)
}

export function getSkyThemeForHour(rawHour: number): SkyTheme {
  const hour = ((rawHour % 24) + 24) % 24
  let k0 = KEYFRAMES[0]
  let k1 = KEYFRAMES[KEYFRAMES.length - 1]
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (hour >= KEYFRAMES[i].hour && hour <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i]
      k1 = KEYFRAMES[i + 1]
      break
    }
  }
  const span = Math.max(0.001, k1.hour - k0.hour)
  const t = (hour - k0.hour) / span

  // Period classification
  let period: SkyPeriod = 'night'
  let periodLabel = 'Night'
  if (hour >= 5.2 && hour < 7.5) {
    period = 'dawn'
    periodLabel = 'Sunrise'
  } else if (hour >= 7.5 && hour < 11) {
    period = 'morning'
    periodLabel = 'Morning'
  } else if (hour >= 11 && hour < 16) {
    period = 'midday'
    periodLabel = 'Day'
  } else if (hour >= 16 && hour < 17.6) {
    period = 'golden'
    periodLabel = 'Golden Hour'
  } else if (hour >= 17.6 && hour < 19.4) {
    period = 'sunset'
    periodLabel = 'Sunset'
  }

  // Sun arc: rises right of peninsula (26%, 37.5%), arcs clear of center title at noon (~36%, 16%), sets toward western bay (68%, 37.5%)
  const daySpan = 19.1 - 5.3
  const dayP = Math.max(0, Math.min(1, (hour - 5.3) / daySpan))
  const sunX = round3(26 + (dayP * dayP) * 44)
  const sunArc = Math.sin(dayP * Math.PI) // 0 at horizon, 1 at zenith
  const sunY = round3(37.5 - sunArc * 21.5)

  // Moon positioned in upper-left sky like reference artwork
  const moonX = 12.5
  const moonY = 12.5

  return {
    hour,
    period,
    periodLabel,
    skyTop: lerpColor(k0.skyTop, k1.skyTop, t),
    skyMid: lerpColor(k0.skyMid, k1.skyMid, t),
    skyHorizon: lerpColor(k0.skyHorizon, k1.skyHorizon, t),
    horizonGlow: lerpColor(k0.horizonGlow, k1.horizonGlow, t),
    horizonGlowOpacity: lerpNum(k0.horizonGlowOpacity, k1.horizonGlowOpacity, t),
    seaHorizon: lerpColor(k0.seaHorizon, k1.seaHorizon, t),
    seaMid: lerpColor(k0.seaMid, k1.seaMid, t),
    seaDeep: lerpColor(k0.seaDeep, k1.seaDeep, t),
    seaCrest: lerpColor(k0.seaCrest, k1.seaCrest, t),
    seaGlitter: lerpColor(k0.seaGlitter, k1.seaGlitter, t),
    seaGlitterOpacity: lerpNum(k0.seaGlitterOpacity, k1.seaGlitterOpacity, t),
    cloudLit: lerpColor(k0.cloudLit, k1.cloudLit, t),
    cloudMid: lerpColor(k0.cloudMid, k1.cloudMid, t),
    cloudShadow: lerpColor(k0.cloudShadow, k1.cloudShadow, t),
    cloudOpacity: lerpNum(k0.cloudOpacity, k1.cloudOpacity, t),
    starOpacity: lerpNum(k0.starOpacity, k1.starOpacity, t),
    sunOpacity: lerpNum(k0.sunOpacity, k1.sunOpacity, t),
    sunCore: lerpColor(k0.sunCore, k1.sunCore, t),
    sunEdge: lerpColor(k0.sunEdge, k1.sunEdge, t),
    sunHalo: lerpColor(k0.sunHalo, k1.sunHalo, t),
    sunX,
    sunY,
    moonOpacity: lerpNum(k0.moonOpacity, k1.moonOpacity, t),
    moonX,
    moonY,
    lightOpacity: lerpNum(k0.lightOpacity, k1.lightOpacity, t),
    campfireGlow: lerpNum(k0.campfireGlow, k1.campfireGlow, t),
    bioluminescence: lerpNum(k0.bioluminescence, k1.bioluminescence, t),
    birdOpacity: lerpNum(k0.birdOpacity, k1.birdOpacity, t),
    birdColor: lerpColor(k0.birdColor, k1.birdColor, t),
    mistOpacity: lerpNum(k0.mistOpacity, k1.mistOpacity, t),
    mountainFar: lerpColor(k0.mountainFar, k1.mountainFar, t),
    mountainMid: lerpColor(k0.mountainMid, k1.mountainMid, t),
    mountainNear: lerpColor(k0.mountainNear, k1.mountainNear, t),
    pineLit: lerpColor(k0.pineLit, k1.pineLit, t),
    pineMid: lerpColor(k0.pineMid, k1.pineMid, t),
    pineShadow: lerpColor(k0.pineShadow, k1.pineShadow, t),
    sandLit: lerpColor(k0.sandLit, k1.sandLit, t),
    sandMid: lerpColor(k0.sandMid, k1.sandMid, t),
    sandWet: lerpColor(k0.sandWet, k1.sandWet, t),
    grassLit: lerpColor(k0.grassLit, k1.grassLit, t),
    grassMid: lerpColor(k0.grassMid, k1.grassMid, t),
    grassShadow: lerpColor(k0.grassShadow, k1.grassShadow, t),
    foliageLit: lerpColor(k0.foliageLit, k1.foliageLit, t),
    foliageDark: lerpColor(k0.foliageDark, k1.foliageDark, t),
    dockTint: lerpColor(k0.dockTint, k1.dockTint, t),
  }
}

export function useSkyTheme(): SkyTheme {
  // Fixed deterministic SSR seed to prevent server/client clock hydration mismatch,
  // then immediately sync to real live local device clock after mount.
  const [liveHour, setLiveHour] = useState<number>(12.5)

  useEffect(() => {
    const sync = () => {
      const now = new Date()
      setLiveHour(now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600)
    }
    const initId = setTimeout(sync, 0)
    const id = setInterval(sync, 10000)
    return () => {
      clearTimeout(initId)
      clearInterval(id)
    }
  }, [])

  return getSkyThemeForHour(liveHour)
}

/* ── Realistic Night & Twilight Stars ── */
function SkyStars({ opacity }: { opacity: number }) {
  if (opacity <= 0.02) return null
  const stars = [
    { x: 4.5, y: 8.5, size: 2.2, tint: '#FFF5DC', delay: 0 },
    { x: 11.2, y: 18.2, size: 1.6, tint: '#DCEBFF', delay: 1.2 },
    { x: 18.4, y: 6.2, size: 1.8, tint: '#FFF2D6', delay: 2.1 },
    { x: 23.6, y: 12.8, size: 2.5, tint: '#FFFFFF', delay: 0.7 },
    { x: 32.2, y: 19.8, size: 2.1, tint: '#FFEED2', delay: 0.2 },
    { x: 39.5, y: 7.5, size: 1.5, tint: '#DCEBFF', delay: 1.7 },
    { x: 45.8, y: 26.2, size: 1.8, tint: '#FFF2D6', delay: 1.4 },
    { x: 51.2, y: 11.4, size: 2.3, tint: '#FFF9EB', delay: 0.8 },
    { x: 56.4, y: 7.4, size: 1.7, tint: '#DCEBFF', delay: 0.6 },
    { x: 65.8, y: 15.8, size: 2.0, tint: '#FFF2D6', delay: 1.9 },
    { x: 71.6, y: 9.8, size: 2.6, tint: '#FFFFFF', delay: 0.9 },
    { x: 76.2, y: 21.8, size: 1.7, tint: '#FFEBD0', delay: 0.4 },
    { x: 81.0, y: 11.2, size: 1.6, tint: '#DCEBFF', delay: 2.4 },
    { x: 85.4, y: 5.5, size: 2.2, tint: '#FFF5DC', delay: 1.6 },
    { x: 90.4, y: 15.9, size: 2.3, tint: '#FFFFFF', delay: 1.1 },
    { x: 94.8, y: 9.2, size: 1.7, tint: '#FFF2D6', delay: 0.5 },
  ]
  return (
    <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none', zIndex: 1 }}>
      {stars.map((s, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            borderRadius: '50%',
            background: s.tint,
            boxShadow: `0 0 ${Math.round(s.size * 2.5)}px ${s.tint}`,
            transform: 'translate(-50%, -50%)',
            animation: `star-twinkle ${2.8 + (i % 4) * 0.9}s ease-in-out infinite`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
      {opacity > 0.35 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: '18%',
              top: '8%',
              width: '52px',
              height: '2px',
              borderRadius: '999px',
              background: 'linear-gradient(90deg, transparent 0%, #FFF7D6 75%, #FFFFFF 100%)',
              boxShadow: '0 0 8px rgba(255, 245, 200, 0.8)',
              opacity: 0,
              animation: 'shooting-star 18s ease-out 3s infinite',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '58%',
              top: '12%',
              width: '44px',
              height: '2px',
              borderRadius: '999px',
              background: 'linear-gradient(90deg, transparent 0%, #E6F4FF 75%, #FFFFFF 100%)',
              boxShadow: '0 0 8px rgba(210, 238, 255, 0.75)',
              opacity: 0,
              animation: 'shooting-star 26s ease-out 11s infinite',
            }}
          />
        </>
      )}
    </div>
  )
}

/* ── Realistic Rising/Setting Sun with Atmospheric Corona & Rays ── */
function AtmosphericSun({ theme }: { theme: SkyTheme }) {
  if (theme.sunOpacity <= 0.01) return null
  const nearHorizon = round3(Math.max(0, 1 - Math.abs(theme.sunY - 36) / 22))
  return (
    <div
      style={{
        position: 'absolute',
        left: `${theme.sunX}%`,
        top: `${theme.sunY}%`,
        width: '74px',
        height: '74px',
        transform: 'translate(-50%, -50%)',
        opacity: theme.sunOpacity,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      {/* Soft Wide Atmospheric Scatter Corona */}
      <div
        style={{
          position: 'absolute',
          inset: `${round3(-56 - nearHorizon * 72)}px`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.sunHalo} 0%, transparent 70%)`,
          opacity: round3(0.32 + nearHorizon * 0.36),
          pointerEvents: 'none',
        }}
      />
      {/* Rotating Subtle Sun Rays */}
      <svg
        viewBox="0 0 140 140"
        style={{
          position: 'absolute',
          inset: '-36px',
          width: 'calc(100% + 72px)',
          height: 'calc(100% + 72px)',
          opacity: round3(0.24 + nearHorizon * 0.16),
          animation: 'sun-rays-rotate 60s linear infinite',
        }}
      >
        {Array.from({ length: 12 }).map((_, idx) => {
          const angle = idx * 30
          return (
            <polygon
              key={idx}
              points="70,6 74,56 66,56"
              fill={theme.sunEdge}
              opacity={idx % 2 === 0 ? 0.55 : 0.3}
              transform={`rotate(${angle} 70 70)`}
            />
          )
        })}
      </svg>

      {/* Luminous Solar Disc */}
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: 'visible' }}>
        <defs>
          <radialGradient id="sunDiscGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme.sunCore} />
            <stop offset="68%" stopColor={theme.sunEdge} stopOpacity="0.96" />
            <stop offset="100%" stopColor={theme.sunHalo} stopOpacity="0.0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#sunDiscGrad)" />
        <circle cx="50" cy="50" r="32" fill={theme.sunCore} opacity="0.92" />
      </svg>
    </div>
  )
}

/* ── Realistic Cratered Moon with Soft Atmospheric Halo ── */
function AtmosphericMoon({ theme }: { theme: SkyTheme }) {
  if (theme.moonOpacity <= 0.01) return null
  return (
    <div
      style={{
        position: 'absolute',
        left: `${theme.moonX}%`,
        top: `${theme.moonY}%`,
        width: '66px',
        height: '66px',
        transform: 'translate(-50%, -50%)',
        opacity: theme.moonOpacity,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      {/* Multi-ring ambient moonlight halo */}
      <div
        style={{
          position: 'absolute',
          inset: '-52px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 245, 220, 0.22) 0%, rgba(210, 228, 250, 0.07) 48%, transparent 75%)',
          pointerEvents: 'none',
        }}
      />
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ filter: 'drop-shadow(0 0 14px rgba(255, 245, 215, 0.55))' }}
      >
        <circle cx="50" cy="50" r="46" fill="#FAF0D4" />
        <circle cx="50" cy="50" r="44" fill="#F6E9C9" />
        {/* Realistic Moon Maria & Craters */}
        <path d="M 38 14 Q 62 12 76 34 Q 82 54 64 70 Q 44 62 42 40 Q 32 28 38 14 Z" fill="#E9D7B2" opacity="0.55" />
        <ellipse cx="34" cy="38" rx="9" ry="8" fill="#E3CFA7" opacity="0.65" />
        <ellipse cx="33" cy="37" rx="5.5" ry="5" fill="#D9C196" opacity="0.7" />
        <ellipse cx="62" cy="54" rx="10" ry="8.5" fill="#E3CFA7" opacity="0.55" />
        <ellipse cx="61" cy="53" rx="6.5" ry="5.5" fill="#D9C196" opacity="0.65" />
        <ellipse cx="42" cy="68" rx="6" ry="5" fill="#E3CFA7" opacity="0.5" />
        <ellipse cx="66" cy="30" rx="5" ry="4.5" fill="#E3CFA7" opacity="0.45" />
        {/* Soft rim shading */}
        <path d="M 52 4 A 46 46 0 0 1 82 82 A 48 48 0 0 0 52 4 Z" fill="#D4BEA0" opacity="0.24" />
      </svg>
    </div>
  )
}

/* ── Drifting Volumetric Clouds + Cirrus Wisps with Sun/Moon Rim Lighting ── */
function VolumetricClouds({ theme }: { theme: SkyTheme }) {
  const clouds = [
    { top: '7.8%', duration: 86, delay: -12, scale: 1.08, flip: false },
    { top: '20.5%', duration: 102, delay: -36, scale: 0.72, flip: true },
    { top: '17.8%', duration: 118, delay: -64, scale: 0.84, flip: false },
    { top: '13.2%', duration: 92, delay: -78, scale: 0.92, flip: true },
    { top: '5.5%', duration: 132, delay: -24, scale: 0.68, flip: false },
    { top: '25.2%', duration: 140, delay: -96, scale: 0.56, flip: true },
  ]
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
      {clouds.map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: c.top,
            left: 0,
            animation: `cloud-drift ${c.duration}s linear infinite`,
            animationDelay: `${c.delay}s`,
            opacity: round3(theme.cloudOpacity * (i % 2 === 0 ? 0.36 : 0.25)),
          }}
        >
          <svg
            width="210"
            height="58"
            viewBox="0 0 195 58"
            style={{
              transform: `scale(${c.flip ? -c.scale : c.scale}, ${c.scale})`,
              overflow: 'visible',
              filter: 'blur(2.2px)',
            }}
          >
            <defs>
              <linearGradient id={`cloudGrad-${i}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={theme.cloudLit} stopOpacity="0.96" />
                <stop offset="52%" stopColor={theme.cloudMid} stopOpacity="0.88" />
                <stop offset="100%" stopColor={theme.cloudShadow} stopOpacity="0.68" />
              </linearGradient>
            </defs>
            {/* Wispy Outer Vapor Trail */}
            <path
              d="M 6 44 Q 20 35 46 38 Q 88 26 138 36 Q 172 34 188 44 Q 152 49 92 48 Q 36 49 6 44 Z"
              fill={theme.cloudShadow}
              opacity="0.32"
            />
            {/* Multi-Puff Cumulus Silhouette */}
            <path
              d="M 18 45 Q 14 35 32 31 Q 39 16 62 18 Q 81 3 108 14 Q 130 9 144 22 Q 168 20 174 35 Q 176 45 158 46 L 28 46 Q 16 46 18 45 Z"
              fill={`url(#cloudGrad-${i})`}
            />
            {/* Highlighted Sunlit Cloud Tops */}
            <path
              d="M 33 30 Q 42 18 63 20 Q 82 6 106 16 Q 128 11 142 23 Q 162 22 169 33 Q 150 27 132 28 Q 108 18 85 22 Q 61 20 40 30 Z"
              fill={theme.cloudLit}
              opacity="0.62"
            />
          </svg>
        </div>
      ))}
    </div>
  )
}

/* ── Animated Wind Wisps, Flapping Coastal Seagulls & Dusk Fireflies ── */
function WindAndBirds({ theme }: { theme: SkyTheme }) {
  const wisps = [
    { top: '16%', duration: 15, delay: -2, width: 120 },
    { top: '28%', duration: 19, delay: -10, width: 150 },
    { top: '34%', duration: 13, delay: -6, width: 95 },
  ]
  const birds = [
    { top: '21%', duration: 32, delay: -4, scale: 1.05, flapSpeed: 0.58 },
    { top: '24%', duration: 36, delay: -6.5, scale: 0.82, flapSpeed: 0.68 },
    { top: '18.5%', duration: 40, delay: -19, scale: 0.72, flapSpeed: 0.74 },
    { top: '26.5%', duration: 44, delay: -26, scale: 0.62, flapSpeed: 0.8 },
  ]
  const fireflies = [
    { right: '8%', bottom: '20%', duration: 4.5, delay: -0.4 },
    { right: '14%', bottom: '15%', duration: 5.2, delay: -1.8 },
    { right: '21%', bottom: '11%', duration: 4.8, delay: -3.1 },
    { right: '5%', bottom: '26%', duration: 5.6, delay: -2.2 },
    { right: '11%', bottom: '28%', duration: 4.1, delay: -0.9 },
  ]

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
      {/* Delicate Moving Wind Wisps */}
      {wisps.map((w, i) => (
        <svg
          key={`wisp-${i}`}
          width={w.width}
          height="18"
          viewBox="0 0 140 18"
          style={{
            position: 'absolute',
            top: w.top,
            left: 0,
            animation: `wind-wisp ${w.duration}s linear infinite`,
            animationDelay: `${w.delay}s`,
          }}
        >
          <path
            d="M 4 11 Q 44 6 88 10 Q 112 12 126 7 Q 134 3 124 2 Q 116 2 120 7"
            fill="none"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      ))}

      {/* Gliding & Flapping Seabirds during Dawn, Day & Sunset */}
      {theme.birdOpacity > 0.03 &&
        birds.map((b, i) => (
          <div
            key={`bird-${i}`}
            style={{
              position: 'absolute',
              top: b.top,
              left: 0,
              opacity: theme.birdOpacity,
              animation: `bird-fly ${b.duration}s linear infinite`,
              animationDelay: `${b.delay}s`,
            }}
          >
            <svg width={22 * b.scale} height={15 * b.scale} viewBox="0 0 20 14" style={{ overflow: 'visible' }}>
              <path
                d="M 1 7 Q 5.5 2 10 7 Q 14.5 2 19 7"
                fill="none"
                stroke={theme.birdColor}
                strokeWidth="1.7"
                strokeLinecap="round"
                style={{
                  transformOrigin: '10px 7px',
                  animation: `bird-flap ${b.flapSpeed}s ease-in-out infinite`,
                }}
              />
            </svg>
          </div>
        ))}

      {/* Subtle evening wind-drifted coastal specks */}
      {theme.bioluminescence > 0.35 &&
        fireflies.map((f, i) => (
          <div
            key={`ff-${i}`}
            style={{
              position: 'absolute',
              right: f.right,
              bottom: f.bottom,
              width: '2.5px',
              height: '2.5px',
              borderRadius: '50%',
              background: '#FFDFA0',
              boxShadow: '0 0 6px 1px rgba(255, 208, 120, 0.45)',
              opacity: round3(theme.bioluminescence * 0.45),
              animation: `firefly-float ${f.duration}s ease-in-out ${f.delay}s infinite`,
            }}
          />
        ))}
    </div>
  )
}

/* ── Horizon Mountain Ridges & Twin Animated Lighthouses ── */
function HorizonMountainsAndLighthouses({ theme }: { theme: SkyTheme }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: '21.5%',
        left: 0,
        right: 0,
        height: '16.9%',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    >
      {/* Distant Panoramic Mountain Silhouettes */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 100"
        preserveAspectRatio="none"
        style={{ display: 'block' }}
      >
        {/* Left Far Mountain Range */}
        <path
          d="M 0 100 L 0 42 Q 65 18 145 45 Q 230 62 315 80 Q 370 92 430 100 Z"
          fill={theme.mountainFar}
        />
        {/* Left Mid Mountain Ridge */}
        <path
          d="M 0 100 L 0 58 Q 90 42 185 68 Q 280 78 365 92 L 420 100 Z"
          fill={theme.mountainMid}
        />
        {/* Right Far Mountain Range */}
        <path
          d="M 760 100 Q 845 78 925 60 Q 1005 32 1085 52 Q 1145 64 1200 42 L 1200 100 Z"
          fill={theme.mountainFar}
        />
        <path
          d="M 810 100 Q 910 82 1010 66 Q 1105 56 1200 72 L 1200 100 Z"
          fill={theme.mountainMid}
        />
      </svg>

      {/* Left Coastal Headlands + Twin Animated Lighthouses (aspect-preserved) */}
      <svg
        viewBox="0 0 320 100"
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: '100%',
          width: 'auto',
          overflow: 'visible',
        }}
      >
        <defs>
          <linearGradient id="lhBeam" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FFF5B8" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#FFE180" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFE180" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Left Headland Mound */}
        <path d="M 0 100 L 0 84 Q 35 72 68 82 Q 108 90 155 100 Z" fill={theme.mountainNear} />
        {/* Right Headland Mound */}
        <path d="M 150 100 Q 190 78 228 72 Q 268 78 310 100 Z" fill={theme.mountainNear} />

        {/* Coastal Harbor Village Lights */}
        {theme.lightOpacity > 0.08 && (
          <g opacity={theme.lightOpacity}>
            <circle cx="32" cy="87" r="1.7" fill="#FFE680" />
            <circle cx="42" cy="86" r="1.4" fill="#FFD266" />
            <circle cx="72" cy="84" r="2.2" fill="#FFEAA3" />
            <circle cx="88" cy="85" r="1.8" fill="#FFD875" />
            <circle cx="98" cy="86" r="1.6" fill="#FFE680" />
            <circle cx="210" cy="86" r="1.5" fill="#FFE680" />
            <circle cx="223" cy="85" r="1.7" fill="#FFD875" />
            <circle cx="231" cy="85" r="1.5" fill="#FFEAA3" />
          </g>
        )}

        {/* Lighthouse 1 (Left, Shorter) */}
        <g transform="translate(49, 54)">
          <polygon points="3,32 5,4 10,4 12,32" fill="#2A3E52" stroke={theme.mountainNear} strokeWidth="0.6" />
          <rect x="4.5" y="0" width="6" height="5" rx="0.8" fill="#2A3E52" />
          <polygon points="4,0 7.5,-4 11,0" fill="#0F1B28" />
          {theme.lightOpacity > 0.05 && (
            <g opacity={theme.lightOpacity}>
              <rect x="5" y="0.6" width="5" height="3.8" rx="0.6" fill="#FFF3B8" />
              <circle cx="7.5" cy="2.5" r="5" fill="rgba(255, 232, 130, 0.35)" />
              <path
                d="M 8 2.5 L 115 -10 L 115 15 Z"
                fill="url(#lhBeam)"
                style={{
                  transformOrigin: '8px 2.5px',
                  animation: 'lighthouse-sweep 7s ease-in-out infinite',
                }}
              />
            </g>
          )}
        </g>

        {/* Lighthouse 2 (Mid-Left, Taller) */}
        <g transform="translate(222, 34)">
          <polygon points="3,42 5.5,4 10.5,4 13,42" fill="#223548" stroke={theme.mountainNear} strokeWidth="0.6" />
          <rect x="5" y="0" width="6" height="5.5" rx="0.8" fill="#1F3042" />
          <polygon points="4.2,0 8,-4.5 11.8,0" fill="#0C1724" />
          {theme.lightOpacity > 0.05 && (
            <g opacity={theme.lightOpacity}>
              <rect x="5.6" y="0.8" width="4.8" height="4.2" rx="0.6" fill="#FFF6C4" />
              <circle cx="8" cy="2.8" r="6" fill="rgba(255, 234, 140, 0.4)" />
              <path
                d="M 8 2.8 L 110 -12 L 110 14 Z"
                fill="url(#lhBeam)"
                style={{
                  transformOrigin: '8px 2.8px',
                  animation: 'lighthouse-sweep 9s ease-in-out -3.5s infinite',
                }}
              />
            </g>
          )}
        </g>
      </svg>
    </div>
  )
}

export default function SkyLayer({ theme }: { theme: SkyTheme }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyMid} 24%, ${theme.skyHorizon} 38.5%, ${theme.seaDeep} 100%)`,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Horizon Atmospheric Solar / Lunar Scatter Glow */}
      <div
        style={{
          position: 'absolute',
          top: '14%',
          left: `${(theme.sunOpacity > theme.moonOpacity ? theme.sunX : theme.moonX) - 24}%`,
          width: '48%',
          height: '28%',
          background: `radial-gradient(ellipse at 50% 88%, ${theme.horizonGlow} 0%, transparent 72%)`,
          opacity: theme.horizonGlowOpacity,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Soft Horizon Aerial Haze Strip */}
      <div
        style={{
          position: 'absolute',
          top: '32%',
          left: 0,
          right: 0,
          height: '6.5%',
          background: `linear-gradient(180deg, transparent 0%, ${theme.skyHorizon} 100%)`,
          opacity: round3(0.28 + theme.mistOpacity * 0.45),
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />

      <SkyStars opacity={theme.starOpacity} />
      <AtmosphericMoon theme={theme} />
      <AtmosphericSun theme={theme} />
      <VolumetricClouds theme={theme} />
      <WindAndBirds theme={theme} />
      <HorizonMountainsAndLighthouses theme={theme} />
    </div>
  )
}
