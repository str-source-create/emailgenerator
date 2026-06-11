export function FieldError({ message }: { message?: string | string[] }) {
  if (!message || message.length === 0) {
    return null;
  }

  return (
    <p className="mt-1 text-sm text-rose-700">
      {Array.isArray(message) ? message.join(" ") : message}
    </p>
  );
}
