interface ApiError {
  code: string
  field: string | null
  message: string
}

interface ApiErrorResponse {
  errors?: ApiError[]
}

/**
 * Extracts a display-ready error message from an Axios error.
 * - Single error → returns the message string.
 * - Multiple errors → returns "field: message" lines joined by newline.
 */
export function extractApiError(err: unknown, fallback = 'An unexpected error occurred'): string {
  const data = (err as { response?: { data?: ApiErrorResponse } }).response?.data
  const errors = data?.errors

  if (!errors?.length) return fallback

  if (errors.length === 1) {
    return errors[0].message
  }

  return errors
    .map((e) => (e.field ? `${e.field}: ${e.message}` : e.message))
    .join('\n')
}
