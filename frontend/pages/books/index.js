// /frontend/pages/books/index.js
import Layout from '../../components/Layout';
import { useDeferredValue, useState } from 'react';
import useSWR from 'swr';
import BookCard from '../../components/BookCard';
import ApiStatus from '../../components/ApiStatus';
import { booksService } from '../../lib/services';
import styles from '../../styles/BooksPage.module.css';
import BookFormModal from '../../components/BookFormModal';

export default function BooksPage() {
  const [q, setQ] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [readingStatus, setReadingStatus] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 20;

  const deferredQ = useDeferredValue(q);
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR(
    ['books', deferredQ, onlyFav, readingStatus, page],
    ([, search, favorite, status, currentPage]) =>
      booksService.list({ q: search, favorite, status, page: currentPage, limit }),
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
    }
  );

  const books = data?.items || [];
  const total = data?.total || 0;

  return (
    <Layout>
      <div className={styles.topBar}>
        <input
          value={q}
          onChange={e => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search books"
          className={styles.searchInput}
        />
        <button onClick={() => mutate()} className={styles.searchButton}>
          Search
        </button>
        <label className={styles.label}>
          <input
            type="checkbox"
            checked={onlyFav}
            onChange={e => {
              setOnlyFav(e.target.checked);
              setPage(1);
            }}
          />
          <span>Favorites only</span>
        </label>
        <label className={styles.label}>
          <span>Reading status</span>
          <select
            value={readingStatus}
            onChange={e => {
              setReadingStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All books</option>
            <option value="to-read">To read</option>
            <option value="reading">Reading</option>
            <option value="finished">Finished</option>
          </select>
        </label>
        <div className={styles.addSampleWrapper}>
           <button onClick={() => setShowCreateModal(true)} className={styles.addSampleButton}>
                Create New Book
 </button>
        </div>
      </div>

      <ApiStatus
        loading={isLoading}
        error={error ? 'Failed to load books.' : ''}
        emptyMessage={!isLoading && !error && books.length === 0 ? 'No books — try adding one' : ''}
      />

      {!isLoading && !error && books.length > 0 && (
        <div className={styles.grid}>
        {books.map(b => (
          <BookCard key={b._id} book={b} onSuccess={mutate} />
        ))}
        </div>
      )}

      <div className={styles.pagination}>
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className={styles.pageBtn}
        >
          Prev
        </button>
        <button
          disabled={page * limit >= total}
          onClick={() => setPage(page + 1)}
          className={styles.pageBtn}
        >
          Next
        </button>
      </div>
      {showCreateModal && (
          <BookFormModal
            onClose={() => setShowCreateModal(false)}
            onSuccess={mutate}
          />
        )}

    </Layout>
  );
}
