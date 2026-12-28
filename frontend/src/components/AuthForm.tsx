import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { type FormEvent, type ReactNode, useState } from 'react'
import { type ApiError, toApiError } from '../api/errors'
import { useAppDispatch } from '../store'
import { sessionStarted } from '../store/authSlice'
import type { Session } from '../types/api'

interface Field<Name> {
  name: Name
  label: string
  type: 'text' | 'email' | 'password'
  autoComplete: string
}

interface AuthFormProps<Name extends string> {
  title: string
  fields: Field<Name>[]
  validate: (values: Record<Name, string>) => { [Key in Name]?: string }
  submit: (values: Record<Name, string>) => Promise<Session>
  children: ReactNode
}

/** Form shared by login and registration. It starts the session, and GuestRoute then opens the next page. */
export function AuthForm<Name extends string>({ title, fields, validate, submit, children }: AuthFormProps<Name>) {
  const dispatch = useAppDispatch()
  const [error, setError] = useState<ApiError>({ message: '', fields: {} })
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const showError = (next: ApiError) => {
      setError(next)
      const invalid = fields.find(({ name }) => next.fields[name])
      if (invalid) (form.elements.namedItem(invalid.name) as HTMLInputElement).focus()
    }

    const data = new FormData(form)
    const values = Object.fromEntries(
      fields.map(({ name, type }) => {
        const value = String(data.get(name))
        return [name, type === 'password' ? value : value.trim()]
      }),
    ) as Record<Name, string>

    const invalid = Object.entries<string | undefined>(validate(values)).filter(([, message]) => message)
    if (invalid.length > 0) {
      showError({ message: '', fields: Object.fromEntries(invalid) as Record<string, string> })
      return
    }

    setSending(true)
    setError({ message: '', fields: {} })
    try {
      dispatch(sessionStarted(await submit(values)))
    } catch (failure) {
      showError(toApiError(failure))
      setSending(false)
    }
  }

  return (
    <Paper sx={{ maxWidth: 420, mx: 'auto', p: 3 }}>
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
        <Typography variant="h4" component="h1">
          {title}
        </Typography>
        {error.message && <Alert severity="error">{error.message}</Alert>}
        {fields.map(({ name, ...field }) => (
          <TextField
            key={name}
            id={name}
            name={name}
            {...field}
            error={Boolean(error.fields[name])}
            helperText={error.fields[name]}
          />
        ))}
        <Button type="submit" variant="contained" size="large" loading={sending}>
          {title}
        </Button>
        {children}
      </Stack>
    </Paper>
  )
}
