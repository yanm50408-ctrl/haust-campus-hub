export function createCloudPaymentSession(
  request: (url: string, headers: Record<string, string>) => Promise<{
    status: number
    data: string
    location: string
    setCookies: string[] | string
  }>,
  bootstrap: (project: string, userAgent: string, cookieUrl: string) => Promise<{
    cookies: string
    error?: string
  }>,
  options?: unknown,
  storage?: {
    read: () => { cookies: string; activatedAt: number } | null
    write: (value: { cookies: string; activatedAt: number } | null) => void
  }
): (url: string) => Promise<{ status: number; data: string; error?: string }>
