const EXPLICIT_SIZE = /(?:^|\s)[hw]-(?:\[(\d+(?:\.\d+)?)px\]|(\d+(?:\.\d+)?))/;

const sizeValue = size => (typeof size === 'number' ? `${size}px` : size);

function classSize(className) {
  const match = EXPLICIT_SIZE.exec(className);
  if (!match) return undefined;
  if (match[1]) return `${match[1]}px`;
  return `${Number(match[2]) * 4}px`;
}

/**
 * Renders a self-hosted Google Material Symbols Rounded glyph by its ligature name.
 * Decorative by default; pass `title` only when the icon itself conveys meaning.
 * Supports either a numeric `size` prop or Tailwind height/width utility classes.
 */
export default function MaterialIcon({ name, size, className = '', title, style, ...rest }) {
  const dimension = sizeValue(size ?? classSize(className) ?? 24);
  return (
    <span
      className={`ff-material-icon${className ? ` ${className}` : ''}`}
      data-icon={name}
      style={{ fontSize: dimension, width: dimension, height: dimension, ...style }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      {...rest}
    />
  );
}
