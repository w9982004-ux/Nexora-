export type PublicEnvironment = {
  neonConfigured: boolean
  neonDatabaseUrl: string | null
  error: string | null
}

export declare function readPublicEnvironment(env: unknown): PublicEnvironment
