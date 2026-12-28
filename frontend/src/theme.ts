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
    // Without animations for people who ask their device for less motion
    motion: { reducedMotion: 'system' },
    components: {
      MuiSkeleton: {
        defaultProps: { animation: 'wave' },
        styleOverrides: {
          root: { '&::after': { background: 'linear-gradient(90deg, transparent, rgb(255 255 255 / 70%), transparent)' } },
        },
      },
    },
  }),
)
