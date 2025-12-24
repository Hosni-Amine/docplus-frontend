import type { Theme, SxProps } from '@mui/material/styles'

import { styled } from '@mui/material/styles'

// ----------------------------------------------------------------------

type FormBuilderPreviewLayoutProps = React.ComponentProps<'div'> & {
  sx?: SxProps<Theme>
  slots: {
    rightPanel: React.ReactNode
    mainPanel: React.ReactNode
  }
  slotProps?: {
    rightPanel?: React.ComponentProps<typeof LayoutPanel>
    mainPanel?: React.ComponentProps<typeof LayoutPanel>
    container?: React.ComponentProps<typeof LayoutContainer>
  }
}

export function FormBuilderPreviewLayout({ slots, slotProps, sx, ...other }: FormBuilderPreviewLayoutProps) {
  return (
    <LayoutRoot sx={sx} {...other}>
      <LayoutContainer {...slotProps?.container}>
        <LayoutPanel
          {...slotProps?.mainPanel}
          flex='1 1 50%'
          sx={{ minWidth: 400, border: '1px solid rgba(124, 124, 124, 0.41)', borderRadius: 1 }}
        >
          {slots.mainPanel}
        </LayoutPanel>
        <LayoutPanel
          {...slotProps?.rightPanel}
          flex='0 0 25%'
          sx={{ minWidth: 300, border: '1px solid rgba(124, 124, 124, 0.41)', borderRadius: 1 }}
        >
          {slots.rightPanel}
        </LayoutPanel>
      </LayoutContainer>
    </LayoutRoot>
  )
}

// ----------------------------------------------------------------------

const LayoutRoot = styled('div')(() => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: '100%'
}))

const LayoutContainer = styled('div')(({ theme }) => ({
  gap: theme.spacing(1),
  display: 'flex',
  flexDirection: 'row',
  overflow: 'hidden',
  width: '100%',
  height: '100%',
  overflowX: 'scroll'
}))

const LayoutPanel = styled('div')<{ flex?: string }>(({ theme, flex = '0 0 25%' }) => ({
  border: `2px solid`,
  flex,
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  backgroundColor: 'background.paper'
}))
