import {
  Fragment,
  useMemo,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Brand, DataTableStyle, Surface } from '../../theme/enums';
import { useResolvedTheme } from '../../theme/BrandProvider';
import { useControllableState } from '../../hooks/useControllableState';
import { ChevronRightGlyph, SortGlyph } from '../../icons/Glyphs';
import styles from './DataTable.module.css';

export interface DataTableRow {
  id: string;
  highlighted?: boolean;
}

export interface DataTableColumn<T extends DataTableRow> {
  key: keyof T & string;
  header: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => ReactNode;
}

export interface DataTableSortState {
  key: string;
  direction: 'asc' | 'desc';
}

export interface DataTableProps<T extends DataTableRow> {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  style?: DataTableStyle;
  brand?: Brand;
  surface?: Surface;
  caption?: string;
  summaryRow?: Partial<Record<keyof T & string, ReactNode>>;
  sortState?: DataTableSortState | null;
  onSortChange?: (next: DataTableSortState | null) => void;
  manualSort?: boolean;
  onRowClick?: (row: T) => void;
  renderExpandedRow?: (row: T) => ReactNode;
  expandedRowIds?: readonly string[];
  defaultExpandedRowIds?: readonly string[];
  onExpandedRowIdsChange?: (nextIds: string[]) => void;
  emptyMessage?: string;
}

function parseLocaleNumber(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isNaN(value) ? Number.NaN : value;
  }
  if (typeof value !== 'string') return Number.NaN;

  const trimmed = value.trim();
  if (!trimmed) return Number.NaN;

  const hasEuro = trimmed.includes('€');
  const stripped = trimmed
    .replace(/[€$£¥%\u00a0\s]/g, '')
    .replace(/^\+/, '');

  if (!/^-?(?:\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,]\d+)?$/.test(stripped)) {
    return Number.NaN;
  }

  const hasDot = stripped.includes('.');
  const hasComma = stripped.includes(',');

  if (hasDot && hasComma) {
    const lastDot = stripped.lastIndexOf('.');
    const lastComma = stripped.lastIndexOf(',');
    if (lastComma > lastDot) {
      return Number(stripped.replace(/\./g, '').replace(',', '.'));
    }
    return Number(stripped.replace(/,/g, ''));
  }

  if (hasComma) {
    if (/^-?\d{1,3}(?:,\d{3})+$/.test(stripped)) {
      return Number(stripped.replace(/,/g, ''));
    }
    return Number(stripped.replace(',', '.'));
  }

  if (hasDot) {
    const dotCount = (stripped.match(/\./g) ?? []).length;
    if (dotCount > 1 && /^-?\d{1,3}(?:\.\d{3})+$/.test(stripped)) {
      return Number(stripped.replace(/\./g, ''));
    }
    if (hasEuro && /^-?\d{1,3}\.\d{3}$/.test(stripped)) {
      return Number(stripped.replace(/\./g, ''));
    }
    return Number(stripped);
  }

  return Number(stripped);
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;

  const numA = parseLocaleNumber(a);
  const numB = parseLocaleNumber(b);

  if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
    return numA - numB;
  }

  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

function isInteractiveTarget(target: EventTarget | null, rowEl: HTMLElement): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const interactive = target.closest(
    'button, a, input, select, textarea, [role="button"], [role="checkbox"], [role="switch"]',
  );
  return Boolean(interactive && interactive !== rowEl);
}

function alignClass(align?: 'left' | 'center' | 'right'): string {
  if (align === 'right') return styles.alignRight;
  if (align === 'center') return styles.alignCenter;
  return styles.alignLeft;
}

export function DataTable<T extends DataTableRow>({
  columns,
  rows,
  style = DataTableStyle.Editorial,
  brand,
  surface,
  caption,
  summaryRow,
  sortState,
  onSortChange,
  manualSort = false,
  onRowClick,
  renderExpandedRow,
  expandedRowIds,
  defaultExpandedRowIds = [],
  onExpandedRowIdsChange,
  emptyMessage = 'No matching records available.',
}: DataTableProps<T>) {
  const theme = useResolvedTheme(brand, surface);
  const [internalSort, setInternalSort] = useState<DataTableSortState | null>(
    null,
  );
  const activeSort = sortState !== undefined ? sortState : internalSort;

  const [openRowIds, setOpenRowIds] = useControllableState<string[]>({
    value: expandedRowIds ? [...expandedRowIds] : undefined,
    defaultValue: [...defaultExpandedRowIds],
    onChange: onExpandedRowIdsChange,
  });

  const isExpandable = Boolean(renderExpandedRow);
  const totalColumns = columns.length + (isExpandable ? 1 : 0);

  const toggleRowExpanded = (rowId: string) => {
    const isExpanded = openRowIds.includes(rowId);
    if (isExpanded) {
      setOpenRowIds(openRowIds.filter((id) => id !== rowId));
    } else {
      setOpenRowIds([...openRowIds, rowId]);
    }
  };

  const handleSort = (columnKey: string) => {
    let next: DataTableSortState | null;
    if (!activeSort || activeSort.key !== columnKey) {
      next = { key: columnKey, direction: 'desc' };
    } else if (activeSort.direction === 'desc') {
      next = { key: columnKey, direction: 'asc' };
    } else {
      next = null;
    }

    if (sortState === undefined) {
      setInternalSort(next);
    }
    onSortChange?.(next);
  };

  const sortedRows = useMemo(() => {
    if (manualSort || !activeSort) return rows;
    const { key, direction } = activeSort;
    const factor = direction === 'asc' ? 1 : -1;
    return [...rows].sort(
      (a, b) => compareValues(a[key as keyof T], b[key as keyof T]) * factor,
    );
  }, [rows, activeSort, manualSort]);

  const handleRowClick = (event: MouseEvent<HTMLTableRowElement>, row: T) => {
    if (!onRowClick) return;
    if (isInteractiveTarget(event.target, event.currentTarget)) return;
    onRowClick(row);
  };

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (!onRowClick) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div
      className={`${styles.container} ${styles[`style_${style}`]}`}
      data-brand={theme.brand}
      data-surface={theme.surface}
      data-style={style}
    >
      <table className={styles.table}>
        {caption && <caption className={styles.caption}>{caption}</caption>}
        <thead>
          <tr className={styles.headRow}>
            {isExpandable && (
              <th scope="col" className={`${styles.th} ${styles.expandCol}`}>
                <span className={styles.srOnly}>Details</span>
              </th>
            )}
            {columns.map((column) => {
              const isSorted = activeSort?.key === column.key;
              const ariaSort = !column.sortable
                ? undefined
                : isSorted
                  ? activeSort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';

              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={`${styles.th} ${alignClass(column.align)}`}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      className={`${styles.sortButton} ${column.align === 'right' ? styles.sortRight : ''} ${column.align === 'center' ? styles.sortCenter : ''}`}
                      onClick={() => handleSort(column.key)}
                    >
                      <span>{column.header}</span>
                      <SortGlyph
                        direction={isSorted ? activeSort.direction : null}
                      />
                    </button>
                  ) : (
                    <span>{column.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={totalColumns} className={styles.emptyCell}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sortedRows.map((row) => {
              const isExpanded = isExpandable && openRowIds.includes(row.id);

              return (
                <Fragment key={row.id}>
                  <tr
                    className={`${styles.bodyRow} ${row.highlighted ? styles.highlightedRow : ''} ${onRowClick ? styles.clickableRow : ''} ${isExpanded ? styles.expandedParentRow : ''}`}
                    data-highlighted={row.highlighted ? 'true' : undefined}
                    data-expanded={isExpanded ? 'true' : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={onRowClick ? (e) => handleRowClick(e, row) : undefined}
                    onKeyDown={onRowClick ? (e) => handleRowKeyDown(e, row) : undefined}
                  >
                    {isExpandable && (
                      <td className={`${styles.td} ${styles.expandCell}`}>
                        <button
                          type="button"
                          className={styles.expandButton}
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                          onClick={() => toggleRowExpanded(row.id)}
                        >
                          <span
                            className={`${styles.expandIcon} ${isExpanded ? styles.expandIconOpen : ''}`}
                            aria-hidden="true"
                          >
                            <ChevronRightGlyph size={14} />
                          </span>
                        </button>
                      </td>
                    )}
                    {columns.map((column, colIdx) => {
                      const rawValue = row[column.key];
                      const rendered = column.render
                        ? column.render(rawValue, row)
                        : (rawValue as ReactNode);

                      return (
                        <td
                          key={column.key}
                          className={`${styles.td} ${alignClass(column.align)} ${colIdx === 0 ? styles.leadCell : ''}`}
                        >
                          {rendered}
                        </td>
                      );
                    })}
                  </tr>
                  {isExpanded && renderExpandedRow && (
                    <tr className={styles.expandedRow}>
                      <td colSpan={totalColumns} className={styles.expandedCell}>
                        {renderExpandedRow(row)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })
          )}
        </tbody>

        {summaryRow && sortedRows.length > 0 && (
          <tfoot>
            <tr className={styles.summaryRow}>
              {isExpandable && (
                <td className={`${styles.td} ${styles.summaryCell} ${styles.expandCell}`} />
              )}
              {columns.map((column, colIdx) => (
                <td
                  key={column.key}
                  className={`${styles.td} ${styles.summaryCell} ${alignClass(column.align)} ${colIdx === 0 ? styles.leadCell : ''}`}
                >
                  {summaryRow[column.key] ?? ''}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
