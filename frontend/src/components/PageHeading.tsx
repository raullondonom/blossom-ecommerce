import Typography from '@mui/material/Typography'
import { usePageTitle } from '../utils/usePageTitle'

/** Main heading of a page, which also names the browser tab. */
export function PageHeading({ title }: { title: string }) {
  usePageTitle(title)
  return (
    <Typography variant="h4" component="h1" gutterBottom>
      {title}
    </Typography>
  )
}
