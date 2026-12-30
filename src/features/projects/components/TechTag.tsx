'use client'

import type { IconType } from 'react-icons'
import { FaCode, FaCloud } from 'react-icons/fa'
import {
  SiReact,
  SiNodedotjs,
  SiKotlin,
  SiAndroid,
  SiSqlite,
  SiGooglemaps,
  SiDoxygen,
  SiGnubash,
  SiGnu,
  SiJson,
  SiTypescript,
  SiJavascript,
  SiPython,
  SiPostgresql,
  SiRedis,
  SiNextdotjs,
  SiExpress,
  SiAframe,
  SiLeaflet,
  SiNestjs,
  SiSwagger,
  SiCplusplus,
} from 'react-icons/si'
import { TbBrandSocketIo, TbHexagonLetterA } from 'react-icons/tb'
import { DiJava } from 'react-icons/di'
import { BsDatabase, BsCpu, BsHddNetwork } from 'react-icons/bs'
import { VscVscode } from 'react-icons/vsc'

/**
 * Map of tech names (lowercase) to their icons
 * Uses website accent color for all icons for cohesive look
 */
const techIconMap: Record<string, IconType> = {
  // Languages
  react: SiReact,
  'react.js': SiReact,
  'node.js': SiNodedotjs,
  nodejs: SiNodedotjs,
  typescript: SiTypescript,
  javascript: SiJavascript,
  python: SiPython,
  java: DiJava,
  kotlin: SiKotlin,
  'c++': SiCplusplus,
  cpp: SiCplusplus,

  // Frameworks
  'next.js': SiNextdotjs,
  nextjs: SiNextdotjs,
  'nest.js': SiNestjs,
  nestjs: SiNestjs,
  express: SiExpress,
  'express.js': SiExpress,
  expressjs: SiExpress,
  'a-frame': SiAframe,
  aframe: SiAframe,

  // Libraries
  'babia-xr': TbHexagonLetterA,
  babiaxr: TbHexagonLetterA,
  leaflet: SiLeaflet,
  websocket: TbBrandSocketIo,
  android: SiAndroid,
  room: SiSqlite,
  'google maps': SiGooglemaps,
  gpx: FaCode,
  mpandroidchart: FaCode,
  mvvm: FaCode,

  // Databases
  postgresql: SiPostgresql,
  postgres: SiPostgresql,
  redis: SiRedis,
  'cosmosdb': FaCloud,
  'azure cosmosdb': FaCloud,
  'azure blob storage': FaCloud,

  // Tools
  'vs code api': VscVscode,
  'vscode api': VscVscode,
  'vs code extension': VscVscode,
  'vs code extension api': VscVscode,
  swagger: SiSwagger,
  jwt: BsDatabase,
  tsdoc: FaCode,
  doxygen: SiDoxygen,
  uml: FaCode,
  umlet: FaCode,
  makefile: SiGnu,
  'shell scripting': SiGnubash,
  'file persistence': BsDatabase,
  'rest api': FaCode,
  'fused location provider': SiAndroid,
  'foreground service': SiAndroid,
  webxr: BsCpu,
  json: SiJson,
  vite: FaCode,
  tailwind: FaCode,
  'tailwind css': FaCode,

  // Academic / Generic
  algorithms: BsCpu,
  'clean architecture': FaCode,
  'data structures': BsDatabase,
  networking: BsHddNetwork,
  systems: BsCpu,
  'c/c++': FaCode,
}

/**
 * Get the icon for a tech name
 * Returns FaCode as fallback for unknown techs
 */
function getTechIcon(tech: string): IconType {
  const key = tech.toLowerCase()
  return techIconMap[key] ?? FaCode
}

/** Name of a technology on a card */
export function TechTag({ tech }: { tech: string }) {
  return <span translate="no"><bdi>{tech}</bdi></span>
}

/**
 * Export the icon map for potential reuse
 */
export { techIconMap, getTechIcon }
