// Image that fails gracefully: if the remote photo can't load, it hides itself so
// the (gradient) parent shows through instead of a broken-image icon.
// Demo photos are placeholders from Unsplash — easily swapped for the client's own.
export function DemoImg({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.style.opacity = '0'
      }}
      style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
    />
  )
}

// Helper to build an Unsplash CDN url for a known photo id.
export const unsplash = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`
