import { Box, Container, type ContainerProps, type SxProps, type Theme, Typography } from '@mui/material'
import type { ReactNode } from 'react'

interface DashboardContentLayoutProps {
  actions?: ReactNode
  children: ReactNode
  description?: ReactNode
  eyebrow?: ReactNode
  maxWidth?: ContainerProps['maxWidth']
  sx?: SxProps<Theme>
  title?: ReactNode
}

export default function DashboardContentLayout({
  actions,
  children,
  description,
  eyebrow = 'Overview',
  maxWidth = 'lg',
  sx,
  title,
}: DashboardContentLayoutProps) {
  return (
    <Box
      sx={{
        backgroundColor: '#f8f9fa',
        py: { xs: 4, md: 6 },
        ...sx,
      }}
    >
      <Container maxWidth={maxWidth}>
        {title ? (
          <Box sx={{ mb: { xs: 4, md: 6 } }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: 3,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ borderLeft: '2px solid', borderColor: 'primary.main', pl: 3 }}>
                {eyebrow ? (
                  <Typography variant="caption" sx={{ letterSpacing: 1.5, color: 'text.secondary' }}>
                    {eyebrow}
                  </Typography>
                ) : null}
                <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                  {title}
                </Typography>
              </Box>
              {actions}
            </Box>
            {description ? (
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 520 }}>
                {description}
              </Typography>
            ) : null}
          </Box>
        ) : null}
        {children}
      </Container>
    </Box>
  )
}
