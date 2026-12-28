import { createAsyncThunk } from '@reduxjs/toolkit'
import { type ApiError, toApiError } from '../api/errors'

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

/** Creates a thunk that always fails with an ApiError, so every screen shows errors the same way. */
export function createApiThunk<Result, Arg>(
  type: string,
  request: (arg: Arg, signal: AbortSignal, getState: () => unknown) => Promise<Result>,
) {
  return createAsyncThunk<Result, Arg, { rejectValue: ApiError }>(type, async (arg, { signal, getState, rejectWithValue }) => {
    try {
      return await request(arg, signal, getState)
    } catch (error) {
      return rejectWithValue(toApiError(error))
    }
  })
}
