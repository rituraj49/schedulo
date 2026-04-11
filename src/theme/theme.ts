import { createTheme } from '@mui/material'

const palette = {
  primary: {
    main: '#006970',
    light: '#00f0ff',
    dark: '#00454d',
    contrastText: '#ffffff',
  },
  primaryContainer: '#00f0ff',
  primaryFixed: '#7df4ff',
  secondary: {
    main: '#a900a9',
    contrastText: '#ffffff',
  },
  secondaryFixed: '#ffd7f5',
  tertiary: '#7212ff',
  surface: '#f8f9fa',
  surfaceContainerLow: '#f3f4f5',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerHighest: '#e6f2f3',
  onSurface: '#191c1d',
  onSurfaceVariant: '#3b494b',
  outlineVariant: '#b9cacb',
}

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: palette.primary,
    secondary: palette.secondary,
    background: {
      default: palette.surface,
      paper: palette.surfaceContainerLowest,
    },
    text: {
      primary: palette.onSurface,
      secondary: palette.onSurfaceVariant,
    },
    divider: 'rgba(0,0,0,0)',
    action: {
      hover: palette.surfaceContainerLow,
    },
  },
  typography: {
    fontFamily: '"Space Grotesk", "Inter", system-ui, sans-serif',
    h1: {
      fontSize: '3.5rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.1,
    },
    h2: {
      fontSize: '1.75rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '1.375rem',
      fontWeight: 600,
      letterSpacing: '0em',
    },
    body1: {
      fontSize: '1rem',
      fontWeight: 400,
      letterSpacing: '0em',
    },
    body2: {
      fontSize: '0.875rem',
      letterSpacing: '0em',
    },
    button: {
      textTransform: 'none',
      letterSpacing: '0.02em',
    },
    caption: {
      fontSize: '0.75rem',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
    },
  },
  shape: {
    borderRadius: 4,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: palette.surface,
          color: palette.onSurface,
          minHeight: '100vh',
          fontFamily: '"Space Grotesk", "Inter", system-ui, sans-serif',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '0.25rem',
          padding: '0.75rem 1.75rem',
          minWidth: '160px',
          boxShadow: 'none',
        },
        containedPrimary: {
          backgroundImage: `linear-gradient(135deg, ${palette.primary.main} 0%, ${palette.primaryContainer} 100%)`,
          color: palette.primary.contrastText,
          border: 0,
          '&:hover': {
            backgroundImage: `linear-gradient(135deg, ${palette.primary.dark} 0%, ${palette.primary.main} 100%)`,
            boxShadow: `0 12px 40px rgba(25, 28, 29, 0.12)`,
          },
        },
        containedSecondary: {
          backgroundColor: 'rgba(230, 242, 243, 0.45)',
          color: palette.onSurface,
          border: `1px solid ${palette.outlineVariant}33`,
          backdropFilter: 'blur(20px)',
          '&:hover': {
            backgroundColor: 'rgba(230, 242, 243, 0.6)',
          },
        },
        text: {
          color: palette.primary.main,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          borderBottom: `1px solid ${palette.outlineVariant}`,
          backgroundColor: 'transparent',
          '&:hover:not(.Mui-disabled):not(.Mui-focused)': {
            borderBottom: `1px solid ${palette.outlineVariant}`,
          },
          '&.Mui-focused': {
            borderBottom: `2px solid ${palette.primary.main}`,
            boxShadow: `0 2px 12px ${palette.primaryFixed}33`,
          },
          '& .MuiOutlinedInput-notchedOutline': {
            border: 'none',
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: palette.surfaceContainerLowest,
          borderRadius: '1rem',
        },
      },
    },
    MuiList: {
      styleOverrides: {
        root: {
          backgroundColor: palette.surfaceContainerLow,
        },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          marginBottom: '0.5rem',
          borderRadius: 12,
          '&:nth-of-type(even)': {
            backgroundColor: palette.surfaceContainerLow,
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: '0.75rem',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontWeight: 600,
          padding: '0.25rem 0.75rem',
        },
      },
    },
  },
})
