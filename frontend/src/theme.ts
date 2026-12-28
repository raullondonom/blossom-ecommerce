import { createTheme, responsiveFontSizes } from '@mui/material/styles'

/** Single place for the colors, typography and shape of the application. Headings are smaller on phones. */
export const theme = responsiveFontSizes(
  createTheme({
    palette: {
      primary: { main: '#6d2e5b' },
      secondary: { main: '#c2577a' },
      background: { default: '#faf7f9' },
    },
    shape: { borderRadius: 8 },
  }),
)
