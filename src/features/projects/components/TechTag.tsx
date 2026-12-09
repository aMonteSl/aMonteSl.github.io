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
 * Renders a tech tag with icon above and text below
 * Uses website colors for cohesive integration
 */
export function TechTag({ tech, className = '' }: TechTagProps) {
  const Icon = getTechIcon(tech)

  return (
    <div
      className={`
        flex flex-col items-center gap-1 px-2 py-1.5
        rounded-lg bg-[var(--card)]/60 
        border border-[var(--border)]/60
        transition-[background-color,border-color] duration-300 ease-[var(--ease)]
        hover:border-[var(--accent)]/40 hover:bg-[var(--card)]/80
        group
        ${className}
      `}
      title={tech}
    >
      <Icon
        className="w-4 h-4 text-[var(--accent)] opacity-80 group-hover:opacity-100 transition-opacity"
        aria-hidden="true"
      />
      <span
        className="text-[11px] text-[var(--fg-muted)] leading-none whitespace-nowrap group-hover:text-[var(--fg)] transition-colors"
        translate="no"
      >
        {tech}
      </span>
    </div>
  )
}

/**
 * Export the icon map for potential reuse
 */
export { techIconMap, getTechIcon }
