/**
 * SkipLink — keyboard-navigation affordance that lets keyboard and screen
 * reader users jump directly to the main content, skipping the navigation.
 *
 * Visually hidden until focused (WCAG 2.4.1 Bypass Blocks).
 */
export function SkipLink({ targetId = 'main-content', label = 'Skip to main content' }: {
  targetId?: string;
  label?: string;
}) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100]
                 focus:px-4 focus:py-2 focus:rounded-md focus:bg-accent focus:text-white
                 focus:shadow-glass-lg focus:outline-none"
    >
      {label}
    </a>
  );
}
