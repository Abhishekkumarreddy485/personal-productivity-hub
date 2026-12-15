export default function ApiStatus({ loading, error, emptyMessage }) {
  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (emptyMessage) return <p>{emptyMessage}</p>;
  return null;
}
