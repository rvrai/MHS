import { cn } from '../../utils/cn';

/**
 * DataTable column definition.
 */
export interface DataTableColumn<T> {
  key: string;
  header: string;
  accessor: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
  headerClassName?: string;
}

/**
 * DataTable props.
 */
export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  keyField: keyof T;
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  selectedId?: string;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string) => void;
  className?: string;
}

/**
 * DataTable — glassmorphic data table with sortable columns, hover states,
 * zebra striping, loading skeleton, and empty state.
 *
 * Follows the DESIGN.md §4.7 specification for dark glassmorphic tables.
 */
export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  keyField,
  isLoading = false,
  emptyMessage = 'No data found',
  onRowClick,
  selectedId,
  sortColumn,
  sortDirection,
  onSort,
  className,
}: DataTableProps<T>) {
  return (
    <div className={cn('glass-card overflow-hidden', className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="sticky top-0 z-10 bg-bg-deep/80 backdrop-blur-glass-sm">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-text-secondary text-left whitespace-nowrap border-b border-glass-border select-none',
                    col.sortable && 'cursor-pointer hover:text-text-primary',
                    sortColumn === col.key && 'text-primary',
                    col.headerClassName
                  )}
                  onClick={() => col.sortable && onSort?.(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && sortColumn === col.key && (
                      <span className="text-primary">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              // Skeleton loading rows
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="animate-shimmer">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 border-b border-glass-border/50">
                      <div className="h-4 bg-glass-light rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty state
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-text-tertiary"
                >
                  <div className="flex flex-col items-center gap-2">
                    <svg className="w-10 h-10 text-text-tertiary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <span className="text-sm">{emptyMessage}</span>
                  </div>
                </td>
              </tr>
            ) : (
              // Data rows
              data.map((row, index) => {
                const rowId = String(row[keyField]);
                const isSelected = selectedId === rowId;
                const isEven = index % 2 === 0;

                return (
                  <tr
                    key={rowId}
                    className={cn(
                      'transition-colors duration-150 border-b border-glass-border/30',
                      isEven && 'bg-glass-light/30',
                      isSelected && 'bg-primary-muted',
                      onRowClick && 'cursor-pointer hover:bg-primary/5'
                    )}
                    onClick={() => onRowClick?.(row)}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'px-4 py-3 text-sm text-text-primary align-middle',
                          col.className
                        )}
                      >
                        {col.accessor(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
