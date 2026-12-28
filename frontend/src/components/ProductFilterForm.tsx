import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CATEGORY_LABELS } from '../utils/format'
import {
  filtersOf,
  MAX_NAME_LENGTH,
  NO_FILTERS,
  type ProductFilters,
  SORT_LABELS,
  toQuery,
  validateFilters,
} from '../utils/productFilters'

function checked(values: ProductFilters) {
  return { values, errors: validateFilters(values) }
}

/** Edits the filters of the URL. Texts are applied with the button or Enter, and lists when they change. */
export function ProductFilterForm() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [{ values, errors }, setForm] = useState(() => checked(filtersOf(params)))

  // The URL also changes from outside the form, for example with the Back button.
  useEffect(() => setForm(checked(filtersOf(params))), [params])

  function apply(filters: ProductFilters) {
    const next = checked(filtersOf(new URLSearchParams(toQuery(filters))))
    setForm(next)
    if (Object.keys(next.errors).length > 0) return
    const query = toQuery(next.values)
    // Repeating a search does not add another step to the Back button.
    void navigate(query, { replace: query === `?${params}` })
  }

  const textField = (name: keyof ProductFilters, label: string) => ({
    id: name,
    label,
    fullWidth: true,
    size: 'small' as const,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      setForm({ values: { ...values, [name]: event.target.value }, errors }),
  })

  const listField = (name: keyof ProductFilters, label: string, empty: string, options: Record<string, string>) => ({
    ...textField(name, label),
    select: true,
    slotProps: { select: { native: true }, inputLabel: { shrink: true } },
    onChange: (event: ChangeEvent<HTMLInputElement>) => apply({ ...values, [name]: event.target.value }),
    children: Object.entries({ '': empty, ...options }).map(([value, text]) => (
      <option key={value} value={value}>
        {text}
      </option>
    )),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    apply(values)
  }

  return (
    <Paper component="form" role="search" noValidate onSubmit={handleSubmit} sx={{ p: 2, mb: 3 }}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField {...textField('name', 'Name')} slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH } }} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField {...listField('category', 'Category', 'All categories', CATEGORY_LABELS)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField {...listField('sort', 'Sort by', 'Default order', SORT_LABELS)} />
        </Grid>
        {(['minPrice', 'maxPrice'] as const).map((name) => (
          <Grid key={name} size={{ xs: 6, md: 4 }}>
            <TextField
              {...textField(name, name === 'minPrice' ? 'Min price' : 'Max price')}
              slotProps={{ htmlInput: { inputMode: 'decimal' }, formHelperText: { role: 'alert' } }}
              error={Boolean(errors[name])}
              helperText={errors[name]}
            />
          </Grid>
        ))}
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack direction="row" spacing={1} sx={{ height: 40 }}>
            <Button type="submit" variant="contained" fullWidth>
              Search
            </Button>
            <Button fullWidth onClick={() => apply(NO_FILTERS)}>
              Clear
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </Paper>
  )
}
