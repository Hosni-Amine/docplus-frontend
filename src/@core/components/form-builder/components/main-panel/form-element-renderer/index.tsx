import type { FormInput } from '../../../form-categories'

import Box from '@mui/material/Box'
import Select from '@mui/material/Select'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { Radio, Switch, MenuItem, Checkbox, FormGroup, RadioGroup, FormControlLabel } from '@mui/material'
import FileUploader from 'src/pages/forms/form-elements/file-uploader'
import FileUploaderSingle from 'src/views/forms/form-elements/file-uploader/FileUploaderSingle'

// ----------------------------------------------------------------------
type FormElementRendererProps = {
  element: FormInput
}

function renderElement(element: FormInput) {
  const props = {
    fullWidth: true,
    multiline: !!element.rows,
    rows: element.rows || 4,
    multiple: element.multiple,
    placeholder: element.placeholder,
    disabled: true
  }

  switch (element.type) {
    //Basic Inputs
    case 'text': {
      return <TextField type='text' {...props} />
    }
    case 'email':
      return <TextField type='email' {...props} />
    case 'textArea': {
      return <TextField type='text' {...props} />
    }
    case 'number': {
      return <TextField type='number' {...props} />
    }

    //Selection Inputs
    case 'checkBox': {
      if (element.isFlat) {
        return (
          <FormGroup {...props} sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: 1 }}>
            {element.options?.map((option, index) => (
              <FormControlLabel
                key={index}
                value={option.value}
                control={<Checkbox checked={false} />}
                label={option.label}
              />
            ))}
          </FormGroup>
        )
      }

      return (
        <Select
          fullWidth
          multiple
          value={[]}
          displayEmpty={!!props.placeholder}
          renderValue={() =>
            props.placeholder ? <Box sx={{ color: 'text.disabled' }}>{props.placeholder}</Box> : null
          }
        >
          {element.options?.map((option, index) => (
            <MenuItem key={index} value={option.value}>
              <Checkbox size='small' sx={{ mr: 1 }} />
              {option.label}
            </MenuItem>
          ))}
        </Select>
      )
    }
    case 'radioButton': {
      if (element.isFlat) {
        return (
          <RadioGroup sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: 1 }}>
            {element.options?.map((option, index) => (
              <FormControlLabel
                key={index}
                value={option.value}
                control={<Radio checked={false} />}
                label={option.label}
              />
            ))}
          </RadioGroup>
        )
      }

      return (
        <Select
          fullWidth
          displayEmpty={!!props.placeholder}
          renderValue={() =>
            props.placeholder ? <Box sx={{ color: 'text.disabled' }}>{props.placeholder}</Box> : null
          }
        >
          {element.options?.map((option, index) => (
            <MenuItem key={index} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      )
    }
    case 'switchButton': {
      return <FormControlLabel label={element.label} control={<Switch checked={false} />} />
    }

    //Date Time Inputs
    case 'datePicker': {
      return <TextField type='date' {...props} />
    }
    case 'timePicker': {
      return <TextField type='time' {...props} />
    }
    case 'dateTimePicker': {
      return <TextField type='datetime-local' {...props} />
    }

    //File Upload Inputs
    case 'fileUpload': {
      return <FileUploaderSingle />
    }
    case 'imageUpload': {
      return <FileUploaderSingle />
    }
    default:
      return null
  }
}

export function FormElementRenderer({ element }: FormElementRendererProps) {
  const input = renderElement(element)

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant='body2' sx={{ mb: 1, fontWeight: 500 }}>
        {element.label}
      </Typography>
      {input}
      {element.required ? <span style={{ color: 'red', fontSize: 12 }}>Champ obligatoire *</span> : null}
    </Box>
  )
}
