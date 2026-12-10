import { useId } from 'react'

// Input yang selalu punya label dan bisa menampilkan pesan error.
// Contoh: <Field label="Email" type="email" value={email} onChange={...} error={errors.email} />
// Untuk teks panjang: <Field as="textarea" rows={4} ... />  (#7)
export default function Field({ label, error, as = 'input', ...props }) {
  const id = useId()
  const errorId = `${id}-error`
  const Tag = as                       // 'input' atau 'textarea'

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      <Tag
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