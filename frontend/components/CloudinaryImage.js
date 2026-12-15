import { optimizeCloudinaryUrl } from '../lib/cloudinary';

export default function CloudinaryImage({
  src,
  alt,
  width = 400,
  className,
  loading = 'lazy',
  style,
}) {
  if (!src) return null;

  return (
    <img
      src={optimizeCloudinaryUrl(src, width)}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      style={style}
    />
  );
}
