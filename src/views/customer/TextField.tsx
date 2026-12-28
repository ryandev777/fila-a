import { useId, type ComponentProps } from 'react'

export type TextFieldProps = ComponentProps<'input'> & {
  counter: string | undefined
  error: string | undefined
}

export const TextField = ({ label, counter, error, ...input }: TextFieldProps & { label: string }) => {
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
      <div className="mt-2 flex min-h-5 justify-between gap-3 text-sm font-semibold">
        <p id={errorId} className="text-velvet-deep">
          {error}
        </p>
        <p className="shrink-0" aria-live="polite">
          {counter}
        </p>
      </div>
    </div>
  )
}
