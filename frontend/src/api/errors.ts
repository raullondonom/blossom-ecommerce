import { isAxiosError } from 'axios'

export interface ApiError {
  message: string
  /** Message of each invalid field, when the API reports them. */
  fields: Record<string, string>
  /** True when the same request can work later. */
  temporary?: boolean
}

interface ProblemDetail {
  detail?: string
  errors?: Record<string, string>
}

/** Turns any failure into a message for the user. Server failures never show their details. */
export function toApiError(error: unknown): ApiError {
  if (!isAxiosError<ProblemDetail>(error)) {
    return { message: 'Something went wrong. Try again.', fields: {} }
  }
  if (!error.response) {
    return { message: 'The server cannot be reached. Check your connection and try again.', fields: {}, temporary: true }
  }
  const { status, data } = error.response
  if (status >= 500 || !data?.detail) {
    return { message: 'Something went wrong. Try again.', fields: {}, temporary: true }
  }
  return { message: data.detail, fields: data.errors ?? {} }
}
