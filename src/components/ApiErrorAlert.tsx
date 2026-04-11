import { Alert, List, ListItem, ListItemText } from '@mui/material'

interface Props {
  error: string | null
}

/**
 * Renders API errors. Multi-field validation errors (separated by '\n') are
 * shown as a list; single errors are shown as plain text.
 */
export default function ApiErrorAlert({ error }: Props) {
  if (!error) return null

  const lines = error.split('\n').filter(Boolean)

  if (lines.length <= 1) {
    return <Alert severity="error">{error}</Alert>
  }

  return (
    <Alert severity="error">
      <List dense disablePadding sx={{ m: 0, p: 0 }}>
        {lines.map((line, i) => (
          <ListItem key={i} disableGutters sx={{ py: 0 }}>
            <ListItemText primary={line} primaryTypographyProps={{ variant: 'body2' }} />
          </ListItem>
        ))}
      </List>
    </Alert>
  )
}
