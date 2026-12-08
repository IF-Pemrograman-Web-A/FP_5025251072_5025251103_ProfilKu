import { useId } from 'react'

// Input yang selalu punya label dan bisa menampilkan pesan error.
// Contoh: <Field label="Email" type="email" value={email} onChange={...} error={errors.email} />
export default function Field({ label, error, ...props }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      <input
        id={id}
        className={`form-control${error ? ' is-invalid' : ''}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <div id={errorId} className="invalid-feedback">{error}</div>}
    </div>
  )
}
