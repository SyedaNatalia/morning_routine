export default function Pagination({ page, pageCount, total, pageSize, onPageChange }) {
  if (pageCount <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="pagination">
      <div className="pagination-info">
        Showing {start}–{end} of {total}
      </div>
      <div className="pagination-controls">
        <button className="page-btn" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>‹</button>
        <button className="page-btn" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>›</button>
      </div>
    </div>
  );
}
