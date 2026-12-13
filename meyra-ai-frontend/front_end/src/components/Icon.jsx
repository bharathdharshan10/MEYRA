/** Material Symbols glyph, exactly as used in the Stitch export. */
export default function Icon({ name, className = '' }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}
