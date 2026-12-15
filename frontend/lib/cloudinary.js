export function optimizeCloudinaryUrl(url, width = 400) {
  if (!url || !url.includes('res.cloudinary.com')) return url;

  return url.replace(
    '/image/upload/',
    `/image/upload/f_auto,q_auto:best,c_fill,w_${width},dpr_auto/`
  );
}
