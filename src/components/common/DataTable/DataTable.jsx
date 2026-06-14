import { useEffect, useMemo, useRef, useState } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import "./DataTable.css";

const isImageUrl = (val) => typeof val === 'string' && val.startsWith('http') && val.match(/\.(jpeg|jpg|gif|png|webp|svg)($|\?)/i);
const isImageArray = (val) => Array.isArray(val) && val.length > 0 && isImageUrl(val[0]);

const ImageWithLoader = ({ src }) => {
    const [loading, setLoading] = useState(true);
    return (
        <div className="position-relative d-flex justify-content-center align-items-center bg-light rounded" style={{ minHeight: '250px', width: '100%' }}>
            {loading && (
                <div className="position-absolute spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            )}
            <img
                src={src}
                alt="Preview"
                className={`img-fluid rounded shadow-sm ${loading ? 'd-none' : 'd-block'}`}
                style={{ maxHeight: '400px', objectFit: 'contain' }}
                onLoad={() => setLoading(false)}
            />
        </div>
    );
};

const TruncatedText = ({ text }) => {
    let stringText = text;
    if (typeof stringText !== 'string') {
        stringText = String(stringText);
    }

    const charLimit = 60;

    if (stringText.length <= charLimit) {
        return <span style={{ whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: '1.5' }}>{stringText}</span>;
    }

    const truncated = stringText.slice(0, charLimit).trim() + "...";

    return (
        <div style={{ whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: '1.5' }}>
            <span>{truncated} </span>
            <div className="tooltip-trigger ms-1" style={{ display: 'inline-block' }}>
                <span className="text-primary text-decoration-underline" style={{ cursor: 'pointer', fontSize: '15px', fontWeight: '700' }}>Learn more</span>
                <div className="custom-tooltip shadow-sm">
                    {stringText}
                </div>
            </div>
        </div>
    );
};

const exportCSV = (columns, data, tableName) => {
    const headers = columns.map(c => c.DisplayName).join(",");
    const rows = data.map(row =>
        columns.map(c => {
            const val = row[c.Field];
            if (val === null || val === undefined) return "";
            if (Array.isArray(val)) return `"${val.join(", ")}"`;
            const str = String(val).replace(/"/g, '""');
            return `"${str}"`;
        }).join(",")
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${tableName || "export"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

const DataTable = ({
    data = [],
    columns = null,
    rowsPerPage = 20,
    tableName = ""
}) => {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [selectedImages, setSelectedImages] = useState(null);
    const [modalTitle, setModalTitle] = useState("");
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);

    const debouncedSearch = useDebounce(search, 400);

    const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });

    const handleSort = (field) => {
        setSortConfig(prev =>
            prev.key === field
                ? { key: field, direction: prev.direction === "asc" ? "desc" : "asc" }
                : { key: field, direction: "asc" }
        );
        setPage(1);
    };

    const actualColumns = columns || (data.length ? Object.keys(data[0]).map(key => ({
        Field: key,
        DisplayName: key
    })) : []);

    const [hiddenColumns, setHiddenColumns] = useState(new Set());
    const [showColToggle, setShowColToggle] = useState(false);
    const colToggleRef = useRef(null);

    const visibleColumns = useMemo(
        () => new Set(actualColumns.map(c => c.Field).filter(f => !hiddenColumns.has(f))),
        [actualColumns, hiddenColumns]
    );

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (colToggleRef.current && !colToggleRef.current.contains(e.target)) {
                setShowColToggle(false);
            }
        };
        if (showColToggle) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showColToggle]);

    const toggleColumn = (field) => {
        setHiddenColumns(prev => {
            const next = new Set(prev);
            if (next.has(field)) {
                next.delete(field);
            } else {
                if (visibleColumns.size > 1) {
                    next.add(field);
                }
            }
            return next;
        });
    };

    const displayedColumns = actualColumns.filter(c => visibleColumns.has(c.Field));

    const filteredData = useMemo(() =>
        data.filter(item =>
            JSON.stringify(item).toLowerCase().includes(debouncedSearch.toLowerCase())
        ),
        [data, debouncedSearch]
    );

    const sortedData = useMemo(() => {
        if (!sortConfig.key) return filteredData;
        return [...filteredData].sort((a, b) => {
            const aVal = a[sortConfig.key];
            const bVal = b[sortConfig.key];
            const aStr = aVal === null || aVal === undefined ? "" : String(aVal);
            const bStr = bVal === null || bVal === undefined ? "" : String(bVal);
            const aNum = parseFloat(aStr);
            const bNum = parseFloat(bStr);
            if (!isNaN(aNum) && !isNaN(bNum)) {
                return sortConfig.direction === "asc" ? aNum - bNum : bNum - aNum;
            }
            return sortConfig.direction === "asc"
                ? aStr.localeCompare(bStr)
                : bStr.localeCompare(aStr);
        });
    }, [filteredData, sortConfig]);

    const totalPages = Math.ceil(sortedData.length / rowsPerPage);
    const startIndex = (page - 1) * rowsPerPage;
    const currentData = sortedData.slice(startIndex, startIndex + rowsPerPage);

    const handleOpenImageModal = (value, title) => {
        setSelectedImages(Array.isArray(value) ? value : [value]);
        setModalTitle(title);
        setIsImageModalOpen(true);
    };

    const renderCellData = (value, row) => {
        if (isImageUrl(value) || isImageArray(value)) {
            const rowTitle = row.title || row.name || "Image Preview";
            return (
                <button
                    className="btn btn-sm btn-light border shadow-sm d-inline-flex align-items-center justify-content-center"
                    onClick={() => handleOpenImageModal(value, rowTitle)}
                    style={{ width: '36px', height: '36px', borderRadius: '8px' }}
                    title="View Image"
                >
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="#3b82f6" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                </button>
            );
        }

        let stringValue = value;
        if (typeof value === "object" && value !== null) {
            stringValue = JSON.stringify(value);
        } else if (value === null || value === undefined) {
            stringValue = "";
        }

        return <TruncatedText text={String(stringValue)} />;
    };

    const SortIcon = ({ field }) => {
        const active = sortConfig.key === field;
        const asc = active && sortConfig.direction === "asc";
        const desc = active && sortConfig.direction === "desc";
        return (
            <span className="sort-icons">
                <span className={`sort-arrow ${asc ? "sort-active" : ""}`}>▲</span>
                <span className={`sort-arrow ${desc ? "sort-active" : ""}`}>▼</span>
            </span>
        );
    };

    return (
        <div style={{ position: 'relative' }}>
            <div className="table-toolbar">
                <div className="search-input-wrapper">
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                        className="search"
                        placeholder={`Search ${tableName}...`}
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>

                <div className="toolbar-actions">
                    <div className="col-toggle-wrapper" ref={colToggleRef}>
                        <button className="toolbar-btn" onClick={() => setShowColToggle(p => !p)}>
                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="8" y1="6" x2="21" y2="6"></line>
                                <line x1="8" y1="12" x2="21" y2="12"></line>
                                <line x1="8" y1="18" x2="21" y2="18"></line>
                                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                                <line x1="3" y1="18" x2="3.01" y2="18"></line>
                            </svg>
                            Columns
                        </button>
                        {showColToggle && (
                            <div className="col-toggle-panel">
                                <div className="col-toggle-header">
                                    <p className="col-toggle-title">Toggle Columns</p>
                                    <button className="col-toggle-close" onClick={() => setShowColToggle(false)} title="Close">
                                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="18" y1="6" x2="6" y2="18"></line>
                                            <line x1="6" y1="6" x2="18" y2="18"></line>
                                        </svg>
                                    </button>
                                </div>
                                {actualColumns.map(col => (
                                    <label key={col.Field} className="col-toggle-item">
                                        <input
                                            type="checkbox"
                                            checked={visibleColumns.has(col.Field)}
                                            onChange={() => toggleColumn(col.Field)}
                                        />
                                        <span>{col.DisplayName}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    <button className="toolbar-btn toolbar-btn-primary" onClick={() => exportCSV(displayedColumns, sortedData, tableName)}>
                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        Export CSV
                    </button>
                </div>
            </div>

            <div className="table-wrapper">
                <table className="table table-bordered mb-0">
                    <thead>
                        <tr>
                            {displayedColumns.map((col, index) => (
                                <th
                                    key={col.Field || index}
                                    onClick={() => handleSort(col.Field)}
                                    className="sortable-th"
                                >
                                    <span>{col.DisplayName}</span>
                                    <SortIcon field={col.Field} />
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.length > 0 ? (
                            currentData.map((row, index) => (
                                <tr key={index}>
                                    {displayedColumns.map((col, idx) => (
                                        <td key={col.Field || idx}>
                                            {renderCellData(row[col.Field], row)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={displayedColumns.length} className="text-center p-0">
                                    <div
                                        className="d-flex flex-column align-items-center justify-content-center text-muted"
                                        style={{
                                            minHeight: '300px',
                                            position: 'sticky',
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            width: 'max-content'
                                        }}
                                    >
                                        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-3 opacity-50">
                                            <circle cx="11" cy="11" r="8"></circle>
                                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                            <line x1="11" y1="8" x2="11" y2="14"></line>
                                            <line x1="8" y1="11" x2="14" y2="11"></line>
                                        </svg>
                                        <h5 className="fw-bold mb-1">No Records Found</h5>
                                        <p className="mb-0">There is no <span className="fw-semibold text-dark">{tableName.toLowerCase()}</span> data for your filter.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="dt-footer">
                <span className="dt-record-count">
                    Showing {Math.min(startIndex + 1, sortedData.length)}–{Math.min(startIndex + rowsPerPage, sortedData.length)} of {sortedData.length} records
                </span>
                <div className="pagination">
                    <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                    {Array.from({ length: totalPages }, (_, i) => (
                        <button
                            key={i}
                            className={page === i + 1 ? "active-page" : ""}
                            onClick={() => setPage(i + 1)}
                        >
                            {i + 1}
                        </button>
                    ))}
                    <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            </div>

            {isImageModalOpen && (
                <div className="image-modal-overlay" onClick={() => setIsImageModalOpen(false)}>
                    <div className="image-modal-content" onClick={e => e.stopPropagation()}>
                        <div className="image-modal-header">
                            <h5 className="image-modal-title">{modalTitle}</h5>
                            <button className="image-modal-close" onClick={() => setIsImageModalOpen(false)} title="Close">
                                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                        <div className="image-gallery d-flex flex-column gap-4 align-items-center">
                            {selectedImages && selectedImages.map((imgUrl, i) => (
                                <ImageWithLoader key={i} src={imgUrl} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DataTable;