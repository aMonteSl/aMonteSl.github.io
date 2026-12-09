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

interface TechTagProps {
  tech: string
  className?: string
}

/**
 * Renders a tech name with its icon inline: no tile, it reads as part of a list
 * Uses website colors for cohesive integration
 */
export function TechTag({ tech, className = '' }: TechTagProps) {
  const Icon = getTechIcon(tech)

  return (
    <span className={`group inline-flex items-center gap-1.5 ${className}`} title={tech}>
      <Icon
        className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]/65 transition-colors duration-300 group-hover:text-[var(--accent)]"
        aria-hidden="true"
      />
      <span
        className="whitespace-nowrap text-xs leading-none text-[var(--fg-muted)] transition-colors duration-300 group-hover:text-[var(--fg)]"
        translate="no"
      >
        {tech}
      </span>
    </span>
  )
}

/**
 * Export the icon map for potential reuse
 */
export { techIconMap, getTechIcon }
