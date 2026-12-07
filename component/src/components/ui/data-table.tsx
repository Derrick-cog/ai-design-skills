import * as React from 'react'

import { cn } from '../../lib/utils'
import { Markdown } from './markdown'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table'

export type SortDirection = 'asc' | 'desc'

export interface SortState {
  key: string
  direction: SortDirection
}

export interface DataTableColumn<TData> {
  /** Unique column id. Doubles as the property read from each row when no `accessor` is given. */
  key: string
  header: React.ReactNode
  /** Value used for sorting and for the default cell rendering. */
  accessor?: (row: TData) => unknown
  /** Custom cell rendering. Falls back to the accessor value. */
  cell?: (row: TData, rowIndex: number) => React.ReactNode
  /**
   * Render the cell value as inline markdown. Ignored when `cell` is set.
   * Useful for note and description columns that support light formatting.
   */
  markdown?: boolean
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  headClassName?: string
  cellClassName?: string
}

export interface DataTableProps<TData>
  extends Omit<React.HTMLAttributes<HTMLTableElement>, 'children'> {
  columns: ReadonlyArray<DataTableColumn<TData>>
  data: ReadonlyArray<TData>
  /** Stable React key per row. Defaults to the row index. */
  getRowId?: (row: TData, index: number) => React.Key
  /** Initial sort. Sorting is client-side and uncontrolled. */
  defaultSort?: SortState
  /** Notified whenever the user changes sort (`null` once sorting is cleared). */
  onSortChange?: (sort: SortState | null) => void
  onRowClick?: (row: TData, index: number) => void
  emptyMessage?: React.ReactNode
  caption?: React.ReactNode
}

const alignClasses: Record<NonNullable<DataTableColumn<unknown>['align']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

function getValue<TData>(row: TData, column: DataTableColumn<TData>): unknown {
  if (column.accessor) return column.accessor(row)
  return (row as Record<string, unknown>)[column.key]
}

/** Nullish values always sort last, regardless of direction. */
function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

function SortIcon({ direction }: { direction: SortDirection | null }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn(
        'ml-1 h-3.5 w-3.5 shrink-0 transition-opacity',
        direction ? 'opacity-100' : 'opacity-40',
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction !== 'desc' && <path d="M8 10.5 L4.5 6.5 h7 Z" />}
      {direction !== 'asc' && <path d="M8 5.5 L11.5 9.5 h-7 Z" />}
    </svg>
  )
}

/**
 * Minimal data table: renders `columns` against `data` with client-side sorting.
 * For anything richer (filtering, pagination, selection) compose the `Table`
 * primitives directly rather than growing this component.
 */
export function DataTable<TData>({
  columns,
  data,
  getRowId,
  defaultSort,
  onSortChange,
  onRowClick,
  emptyMessage = 'No results.',
  caption,
  className,
  ...props
}: DataTableProps<TData>) {
  const [sort, setSort] = React.useState<SortState | null>(defaultSort ?? null)

  const sortedData = React.useMemo(() => {
    if (!sort) return data
    const column = columns.find((c) => c.key === sort.key)
    if (!column) return data

    const factor = sort.direction === 'asc' ? 1 : -1
    return [...data].sort((rowA, rowB) => {
      const a = getValue(rowA, column)
      const b = getValue(rowB, column)
      if (a == null && b == null) return 0
      if (a == null) return 1
      if (b == null) return -1
      return compare(a, b) * factor
    })
  }, [columns, data, sort])

  // asc -> desc -> unsorted
  const toggleSort = (key: string) => {
    const next: SortState | null =
      sort?.key !== key
        ? { key, direction: 'asc' }
        : sort.direction === 'asc'
          ? { key, direction: 'desc' }
          : null
    setSort(next)
    onSortChange?.(next)
  }

  return (
    <Table className={className} {...props}>
      {caption ? <TableCaption>{caption}</TableCaption> : null}
      <TableHeader>
        <TableRow>
          {columns.map((column) => {
            const direction = sort?.key === column.key ? sort.direction : null
            return (
              <TableHead
                key={column.key}
                aria-sort={
                  !column.sortable
                    ? undefined
                    : direction === 'asc'
                      ? 'ascending'
                      : direction === 'desc'
                        ? 'descending'
                        : 'none'
                }
                className={cn(
                  column.align && alignClasses[column.align],
                  column.headClassName,
                )}
              >
                {column.sortable ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(column.key)}
                    className={cn(
                      '-mx-2 inline-flex h-8 items-center rounded-md px-2 font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      column.align === 'right' && 'ml-0 -mr-2',
                    )}
                  >
                    {column.header}
                    <SortIcon direction={direction} />
                  </button>
                ) : (
                  column.header
                )}
              </TableHead>
            )
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedData.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={columns.length}
              className="h-24 text-center text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          sortedData.map((row, rowIndex) => (
            <TableRow
              key={getRowId ? getRowId(row, rowIndex) : rowIndex}
              onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
              className={cn(onRowClick && 'cursor-pointer')}
            >
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  className={cn(
                    column.align && alignClasses[column.align],
                    column.cellClassName,
                  )}
                >
                  {column.cell ? (
                    column.cell(row, rowIndex)
                  ) : column.markdown ? (
                    <Markdown inline>{String(getValue(row, column) ?? '')}</Markdown>
                  ) : (
                    String(getValue(row, column) ?? '')
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
