import { isAxiosError } from 'axios'

export interface ApiError {
  message: string
  /** Message of each invalid field, when the API reports them. */
  fields: Record<string, string>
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
    return { message: 'The server cannot be reached. Check your connection and try again.', fields: {} }
  }
  const { status, data } = error.response
  if (status >= 500 || !data?.detail) {
    return { message: 'Something went wrong. Try again.', fields: {} }
  }
  return { message: data.detail, fields: data.errors ?? {} }
}
