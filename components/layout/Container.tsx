// components/layout/Container.tsx
export function Container({
  children,
  className = "",
  maxWidth = "max-w-5xl",
}: {
  children: React.ReactNode;
  className?: string;
  maxWidth?: string;
}) {
  return <div className={`mx-auto w-full ${maxWidth} px-6 ${className}`}>{children}</div>;
}