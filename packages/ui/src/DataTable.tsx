'use client';

import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, Search, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import styles from './DataTable.module.css';

export interface Column<T> {
  id: string;
  label: string;
  sortable?: boolean;
  accessor: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  expandedContent?: (row: T) => React.ReactNode;
  onViewDetails?: (row: T) => void;
  pageSize?: number;
  searchable?: boolean;
  selectable?: boolean;
}

export function DataTable<T extends { id: string | number }>({
  columns,
  data,
  expandedContent,
  onViewDetails,
  pageSize = 10,
  searchable = false,
  selectable = false,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRows, setExpandedRows] = useState<Set<string | number>>(new Set());
  const [selectedRows, setSelectedRows] = useState<Set<string | number>>(new Set());

  const handleSort = (columnId: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === columnId && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: columnId, direction });
  };

  const toggleRowExpansion = (id: string | number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const toggleRowSelection = (id: string | number) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const toggleAllSelection = () => {
    if (selectedRows.size === filteredAndSortedData.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredAndSortedData.map(row => row.id)));
    }
  };

  const getCellValue = (col: Column<T>, row: T) => {
    if (typeof col.accessor === 'function') {
      return col.accessor(row);
    }
    if ((col as any).render && typeof (col as any).render === 'function') {
      const key = col.id || (col as any).key;
      return (col as any).render(row[key as keyof T]);
    }
    const key = col.id || (col as any).key;
    if (key && row[key as keyof T] !== undefined) {
      return String(row[key as keyof T]);
    }
    return null;
  };

  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    if (searchTerm && searchable) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(row => {
        return columns.some(col => {
          const val = getCellValue(col, row);
          if (typeof val === 'string' || typeof val === 'number') {
            return String(val).toLowerCase().includes(lowerSearch);
          }
          return false;
        });
      });
    }

    if (sortConfig) {
      result.sort((a, b) => {
        const col = columns.find(c => (c.id || (c as any).key || c.label) === sortConfig.key);
        if (!col) return 0;
        const aVal = getCellValue(col, a);
        const bVal = getCellValue(col, b);
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, searchable, sortConfig, columns]);

  const totalPages = Math.ceil(filteredAndSortedData.length / pageSize);
  const paginatedData = filteredAndSortedData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className={styles.container}>
      {searchable && (
        <div className={styles.toolbar}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} size={18} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      )}

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {selectable && (
                <th className={styles.checkboxCell}>
                  <input
                    type="checkbox"
                    checked={selectedRows.size > 0 && selectedRows.size === filteredAndSortedData.length}
                    onChange={toggleAllSelection}
                  />
                </th>
              )}
              {expandedContent && <th className={styles.expandCell}></th>}
              {columns.map((col, idx) => {
                const colKey = col.id || (col as any).key || col.label || idx;
                return (
                  <th
                    key={colKey}
                    className={`${styles.th} ${col.sortable ? styles.sortable : ''}`}
                    onClick={() => col.sortable && handleSort(String(colKey))}
                  >
                    <div className={styles.thContent}>
                      {col.label}
                      {col.sortable && (
                        <span className={styles.sortIcon}>
                          {sortConfig && sortConfig.key === String(colKey) ? (
                            sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                          ) : (
                            <ArrowUpDown size={14} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              {onViewDetails && <th className={styles.actionCell}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0) + (expandedContent ? 1 : 0) + (onViewDetails ? 1 : 0)} className={styles.emptyState}>
                  No data available
                </td>
              </tr>
            ) : (
              paginatedData.map(row => (
                <React.Fragment key={row.id}>
                  <tr className={`${styles.tr} ${selectedRows.has(row.id) ? styles.selectedRow : ''}`}>
                    {selectable && (
                      <td className={styles.checkboxCell}>
                        <input
                          type="checkbox"
                          checked={selectedRows.has(row.id)}
                          onChange={() => toggleRowSelection(row.id)}
                        />
                      </td>
                    )}
                    {expandedContent && (
                      <td className={styles.expandCell}>
                        <button
                          className={styles.expandBtn}
                          onClick={() => toggleRowExpansion(row.id)}
                        >
                          {expandedRows.has(row.id) ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                      </td>
                    )}
                    {columns.map((col, idx) => {
                      const colKey = col.id || (col as any).key || col.label || idx;
                      return (
                        <td key={colKey} className={styles.td}>
                          {getCellValue(col, row)}
                        </td>
                      );
                    })}
                    {onViewDetails && (
                      <td className={styles.actionCell}>
                        <button className={styles.actionBtn} onClick={() => onViewDetails(row)}>
                          View Details
                        </button>
                      </td>
                    )}
                  </tr>
                  {expandedContent && expandedRows.has(row.id) && (
                    <tr className={styles.expandedRow}>
                      <td colSpan={columns.length + (selectable ? 1 : 0) + 2} className={styles.expandedCell}>
                        <div className={styles.expandedContentWrapper}>
                          {expandedContent(row)}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Floating Bulk Action Toolbar for Row Checkboxes */}
      {selectedRows.size > 0 && (
        <div className={styles.selectionToolbar}>
          <div className={styles.selectionCount}>
            <span className={styles.countBadge}>{selectedRows.size}</span>
            <span>Item{selectedRows.size > 1 ? 's' : ''} Selected</span>
          </div>
          <div className={styles.selectionActions}>
            {onViewDetails && (
              <button 
                className={styles.selectionBtnPrimary}
                onClick={() => {
                  const firstSelectedId = Array.from(selectedRows)[0];
                  const item = data.find(d => d.id === firstSelectedId);
                  if (item) onViewDetails(item);
                }}
              >
                View Selected Profile
              </button>
            )}
            <button 
              className={styles.selectionBtnSecondary}
              onClick={() => {
                const selectedData = data.filter(d => selectedRows.has(d.id));
                const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedData, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", jsonStr);
                downloadAnchor.setAttribute("download", `agrifamm_export_${Date.now()}.json`);
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              }}
            >
              Export Selected (JSON/CSV)
            </button>
            <button 
              className={styles.selectionBtnDanger}
              onClick={() => {
                alert(`${selectedRows.size} item(s) processed in batch action!`);
                setSelectedRows(new Set());
              }}
            >
              Deselect / Clear
            </button>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            Previous
          </button>
          <span className={styles.pageInfo}>
            Page {currentPage} of {totalPages}
          </span>
          <button
            className={styles.pageBtn}
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
