import React, { useId } from 'react'
import { Button } from '../../components/shadcn/button'
import { Input } from '../../components/shadcn/input'
import { Label } from '../../components/shadcn/label'

type FieldProps = React.ComponentProps<typeof Input> & { label: string }

export const Field: React.FC<FieldProps> = ({ label, ...props }) => {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} required className="h-11" {...props} />
    </div>
  )
}

export const CodeField: React.FC<{
  value: string
  onChange: (_code: string) => void
}> = ({ value, onChange }) => (
  <Field
    label="Codice a 6 cifre"
    inputMode="numeric"
    autoComplete="one-time-code"
    pattern="[0-9]{6}"
    title="6 cifre"
    value={value}
    onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
  />
)

export const PrimaryButton: React.FC<React.ComponentProps<typeof Button>> = (
  props,
) => <Button type="submit" size="lg" className="w-full" {...props} />

export const ErrorMessage: React.FC<{ children: string }> = ({ children }) => (
  <p role="alert" className="text-sm text-destructive">
    {children}
  </p>
)
