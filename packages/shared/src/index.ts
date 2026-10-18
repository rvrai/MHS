// === Components — Atoms ===
export { Button, buttonVariants } from './components/atoms/Button';
export type { ButtonProps } from './components/atoms/Button';

export { Input } from './components/atoms/Input';
export type { InputProps } from './components/atoms/Input';

export { GlassPanel } from './components/atoms/GlassPanel';
export type { GlassPanelProps } from './components/atoms/GlassPanel';

export { Badge } from './components/atoms/Badge';
export type { BadgeProps } from './components/atoms/Badge';

export { Checkbox } from './components/atoms/Checkbox';
export type { CheckboxProps } from './components/atoms/Checkbox';

export { Textarea } from './components/atoms/Textarea';
export type { TextareaProps } from './components/atoms/Textarea';

export { Select } from './components/atoms/Select';
export type { SelectProps } from './components/atoms/Select';

export { Modal } from './components/atoms/Modal';
export type { ModalProps } from './components/atoms/Modal';

export { SkipLink } from './components/atoms/SkipLink';

// === Components — Molecules ===
export { DataTable } from './components/molecules/DataTable';
export type { DataTableProps, DataTableColumn } from './components/molecules/DataTable';

export { Skeleton, SkeletonTable, SkeletonCard } from './components/molecules/Skeleton';

export { EmptyState } from './components/molecules/EmptyState';

export { ErrorToast } from './components/molecules/ErrorToast';

export { CookieConsentBanner } from './components/molecules/CookieConsentBanner';

// === Components — Templates ===
export { DashboardShell } from './components/templates/DashboardShell';
export type { DashboardShellProps } from './components/templates/DashboardShell';

export { LegalPage } from './components/templates/LegalPage';
export type { LegalPageProps } from './components/templates/LegalPage';

// === Models (Result) ===
export {
  success,
  failure,
  isSuccess,
  isFailure,
  map,
  flatMap,
  getOrElse,
  mapError,
  fold,
  tryCatch,
  tryCatchAsync,
  toAppError,
} from './models/Result';
export type { Result, Success, Failure, AppError } from './models/Result';

// === Utilities ===
export { cn } from './utils/cn';
export { exportToCSV } from './utils/exportToCSV';

export {
  pipe,
  compose,
  identity,
  tap,
  debounce,
  throttle,
  memoize,
  maybe,
  prop,
  groupBy,
  uniqueBy,
  clamp,
} from './utils/functional';

export {
  hexToRgb,
  relativeLuminance,
  contrastRatio,
  passesAA,
  accessibleTextColor,
  nextAriaId,
} from './utils/accessibility';

// === Hooks (SEO) ===
export { usePageTitle, useDocumentMeta } from './hooks/seo';
export type { SeoOptions } from './hooks/seo';

// === Store (consent) ===
export { useConsentStore, hasConsent, STORAGE_KEY } from './store/consent';
export type { ConsentValue } from './store/consent';

// === Forms (dynamic form evaluation engine) ===
export {
  evaluateFormula,
  findApplicableRange,
  evaluateRange,
  isFieldVisible,
  getFieldNote,
} from './forms/evaluation';
export type {
  RangeStatus,
  NoteSeverity,
  RangeSet,
  ShowWhen,
  ReferenceNote,
  FieldLike,
} from './forms/evaluation';

// === Theme (org palette injection) ===
export { applyOrgTheme, loadOrgTheme, DEFAULT_PALETTE } from './theme/applyTheme';
export type { OrgTheme } from './theme/applyTheme';
export { useOrgTheme } from './theme/useTheme';

// === Site data ===
export { siteData, metaDescription } from './site/siteData';
export type { SiteData, SiteSection } from './site/siteData';

// Note: `theme/tailwind.config` is intentionally NOT re-exported here — it is a
// build-time-only Tailwind config (uses CommonJS `require`) and must never be
// bundled into the browser module graph.
