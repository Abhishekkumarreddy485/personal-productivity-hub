import { useDeferredValue, useState } from 'react';
import useSWR from 'swr';
import Layout from '../../components/Layout';
import { interviewService } from '../../lib/services';
import InterviewCard from '../../components/InterviewCard';
import QuestionForm from '../../components/QuestionForm';
import ApiStatus from '../../components/ApiStatus';
import styles from '../../styles/InterviewPage.module.css'; // ✅ new CSS file

export default function InterviewPage() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;
  const deferredSearch = useDeferredValue(search);
  const { data, error, isLoading, mutate } = useSWR(
    ['interview-questions', deferredSearch, page],
    ([, query, currentPage]) =>
      interviewService.list({ search: query, page: currentPage, limit }),
    { keepPreviousData: true, revalidateOnFocus: false }
  );

  const questions = data?.questions || [];
  const total = data?.total || 0;

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Interview Prep</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className={styles.addBtn}
          >
            {showForm ? 'Close' : 'Add Question'}
          </button>
        </div>

        {showForm && <QuestionForm onSuccess={mutate} />}

        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search questions..."
          className={styles.searchInput}
        />

        <ApiStatus
          loading={isLoading}
          error={error ? 'Failed to load questions.' : ''}
          emptyMessage={!isLoading && !error && questions.length === 0 ? 'No questions found.' : ''}
        />

        {!isLoading && !error && questions.length > 0 && (
          <div className={styles.grid}>
            {questions.map((q) => (
              <InterviewCard
                key={q._id}
                question={q}
                onDelete={mutate}
                onUpdate={mutate}
              />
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
      </div>
    </Layout>
  );
}
