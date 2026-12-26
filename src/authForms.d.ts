type Result = { ok: boolean; errors: Partial<Record<'email' | 'password' | 'confirm' | 'acceptTerms' | 'accountKind', string>>; value: { email: string; accountKind?: 'personnel' | 'organisation' } }
export function validateEmail(value: unknown): { email: string; error: string }
export function validateLogin(input?: Record<string, unknown>): Result
export function passwordIssues(password: unknown): string[]
export function validateRegister(input?: Record<string, unknown>): Result
export function validateResetRequest(input?: Record<string, unknown>): Result
