import { useId, type ComponentProps } from 'react'

export type TextFieldProps = ComponentProps<'input'> & { error: string | undefined }

export const TextField = ({ label, error, ...input }: TextFieldProps & { label: string }) => {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div>
      <label className="font-semibold" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="mt-1 h-12 w-full rounded-md border-2 border-room-line px-3 transition-colors hover:border-room focus-visible:outline-offset-1 focus-visible:outline-night aria-invalid:border-velvet-deep"
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        {...input}
      />
      <p id={errorId} className="mt-2 min-h-5 text-sm font-semibold text-velvet-deep">
        {error}
      </p>
    </div>
  )
}
