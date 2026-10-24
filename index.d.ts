export interface Software { name: string; note?: string }

export interface Suite {
  id: string; name: string; domain: string; org: string
  site?: string; tagline: string; powers?: string[]; uses?: string[]
  curated?: boolean; deprecated?: boolean; softwares: Software[]
}

export interface Domain { id: string; name: string; description: string; deprecated?: boolean }

export interface PlatformEdition { id: string; name: string; description: string }

export interface Platform {
  id: string; name: string; vendor?: string; tagline: string; story: string
  core?: string; suites: string[]; builds_on?: string; editions?: PlatformEdition[]
}

export declare const version: string
export declare const platforms: Platform[]
export declare const domains: Domain[]
export declare const suites: Suite[]

declare const _default: { version: string; platforms: Platform[]; domains: Domain[]; suites: Suite[] }
export default _default
