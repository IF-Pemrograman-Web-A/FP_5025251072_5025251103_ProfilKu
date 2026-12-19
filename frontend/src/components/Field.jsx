// components/Field.jsx - input + label + teks bantu + pesan error yang bisa dipakai ulang
import { useId } from 'react';

export default function Field({ label, error, hint, as = 'input', ...props }) {
  const id = useId();                          // id unik untuk menghubungkan label, teks bantu, dan input
  const Tag = as;                              // 'input' atau 'textarea'
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  // screen reader membacakan teks bantu dan pesan error setelah label
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      <Tag id={id} className={`form-control${error ? ' is-invalid' : ''}`}
        aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...props} />
      {error && <div id={errorId} className="invalid-feedback">{error}</div>}
      {hint && <div id={hintId} className="form-text">{hint}</div>}
    </div>
  );
}