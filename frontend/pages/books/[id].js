// /frontend/pages/books/[id].js
import Layout from '../../components/Layout';
import dynamic from 'next/dynamic';
import { booksService, quotesService } from '../../lib/services';
import { useRouter } from 'next/router';
import { useState, useEffect, useRef } from 'react';
import CloudinaryImage from '../../components/CloudinaryImage';
import styles from '../../styles/BookDetail.module.css';

const PDFViewer = dynamic(
  () => import('../../components/PDFViewer'),
  {
    ssr: false,
    loading: () => <p>Loading PDF viewer...</p>,
  }
);

export default function BookDetail() {
  const r = useRouter();
  const { id } = r.query;
  const [book, setBook] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [newQuote, setNewQuote] = useState('');
  const [newImage, setNewImage] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [quotesPage, setQuotesPage] = useState(1);
  const [quotesTotal, setQuotesTotal] = useState(0);
  const quoteLimit = 20;
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusError, setStatusError] = useState('');

  // 👇 ref for file input
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (id) fetchBook();
  }, [id]);

  useEffect(() => {
    if (id) fetchQuotes();
  }, [id, quotesPage]);

  async function fetchBook() {
    try {
      const result = await booksService.get(id);
      setBook(result);
      if ((result.readingStatus || 'to-read') === 'to-read') {
        try {
          setBook(await booksService.update(id, { readingStatus: 'reading' }));
        } catch (err) {
          console.error(err);
          setStatusError(err.response?.data?.message || 'Failed to update reading status.');
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function updateReadingStatus(readingStatus) {
    setStatusSaving(true);
    setStatusError('');
    try {
      setBook(await booksService.update(id, { readingStatus }));
    } catch (err) {
      setStatusError(err.response?.data?.message || 'Failed to update reading status.');
    } finally {
      setStatusSaving(false);
    }
  }

  async function fetchQuotes(targetPage = quotesPage) {
    try {
      const data = await quotesService.list(id, {
        page: targetPage,
        limit: quoteLimit,
      });
      setQuotes(data.items || []);
      setQuotesTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAddQuote() {
    if (!newQuote.trim() && !newImage) return;

    try {
      const formData = new FormData();
      if (newQuote.trim()) formData.append('text', newQuote);
      if (newImage) formData.append('image', newImage);

      await quotesService.create(id, formData);

      setNewQuote('');
      setNewImage(null);

      // 👇 clear file input value so filename disappears
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setQuotesPage(1);
      await fetchQuotes(1);
    } catch (err) {
      console.error(err);
      alert('Login required to add quotes.');
    }
  }

  async function handleExport(format) {
    try {
      const result = await quotesService.export(id, format);
      const blob = new Blob([result.data], { type: result.contentType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(book?.title || 'book')}-quotes.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleToggleFavorite(id) {
    try {
      const quote = quotes.find((q) => q._id === id);
      await quotesService.update(id, { favorite: !quote.favorite });
      fetchQuotes();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleEditQuote(quote) {
    const updatedText = prompt('Edit quote:', quote.text);
    if (updatedText && updatedText !== quote.text) {
      try {
        await quotesService.update(quote._id, { text: updatedText });
        fetchQuotes();
      } catch (err) {
        console.error(err);
      }
    }
  }

  async function handleDeleteQuote(id) {
  try {
    await quotesService.delete(id);
    fetchQuotes(); // Refresh the list after successful deletion
  } catch (err) {
    console.error(err);
  }
}

  if (!book)
    return (
      <Layout>
        <div>Loading...</div>
      </Layout>
    );

  return (
    <Layout>
      <div className={styles.page}>
        <section className={styles.bookHero}>
          <div className={styles.coverWrapper}>
            <CloudinaryImage
              src={book.coverImageUrl || '/placeholder.png'}
              alt={book.title}
              width={600}
              className={styles.coverImage}
            />
          </div>
          <div className={styles.content}>
            <p className={styles.eyebrow}>Book details</p>
            <h1 className={styles.title}>{book.title}</h1>
            <p className={styles.meta}>
              {book.author} <span aria-hidden="true">&bull;</span> {book.year}
            </p>
            <p className={styles.summary}>{book.summary}</p>
            <div className={styles.statusControl}>
              <label className={styles.fieldLabel} htmlFor="reading-status">Reading status</label>
              <select
                id="reading-status"
                className={styles.readingStatusSelect}
                value={book.readingStatus || 'to-read'}
                onChange={e => updateReadingStatus(e.target.value)}
                disabled={statusSaving}
              >
                <option value="to-read">To Read</option>
                <option value="reading">Reading</option>
                <option value="finished">Finished</option>
              </select>
              {statusError && <p className={styles.statusError} role="alert">{statusError}</p>}
            </div>
          </div>
        </section>

        <section className={styles.quotesSection}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>Saved highlights</p>
              <h2 className={styles.quotesTitle}>Quotes</h2>
            </div>
            <span className={styles.quoteCount}>{quotesTotal} total</span>
          </div>

          <div className={styles.quotesGrid}>
          {quotes.map((q, idx) => (
            // <div
            //   key={q._id}
            //   className={`${styles.quoteCard} ${styles[`bg${idx % 5}`]}`}
            // >
            //   <div className={styles.quoteActions}>
            //     <button
            //       onClick={() => handleToggleFavorite(q._id)}
            //       className={styles.favoriteBtn}
            //     >
            //       {q.favorite ? '★' : '☆'}
            //     </button>
            //     <button
            //       onClick={() => handleEditQuote(q)}
            //       className={styles.editBtn}
            //     >
            //       Edit
            //     </button>
            //     <button
            //       onClick={() => handleDeleteQuote(q._id)}
            //       className={styles.deleteBtn}
            //     >
            //       Delete
            //     </button>
            //   </div>
            //   <p className={styles.quoteText}>
            //     {q.imageUrl ? (
            //       <img
            //         src={q.imageUrl}
            //         alt="Quote"
            //         className={styles.quoteImage}
            //       />
            //     ) : q.text ? (
            //       q.text.split('\n').map((line, i) => (
            //         <span key={i}>
            //           {line}
            //           <br />
            //         </span>
            //       ))
            //     ) : (
            //       <em>No content</em>
            //     )}
            //   </p>
            //   <div className={styles.quoteAuthor}>{book.author}</div>
            //   <div className={styles.quoteDate}>
            //     {new Date(q.createdAt).toLocaleString()}
            //   </div>
            // </div>
//             <div
//   key={q._id}
//   className={`${styles.quoteCard} ${q.imageUrl ? styles.imageQuote : styles[`bg${idx % 5}`]}`}
// >
//   <div className={styles.quoteActions}>
//     <button onClick={() => handleToggleFavorite(q._id)} className={styles.favoriteBtn}>
//       {q.favorite ? '★' : '☆'}
//     </button>
//     <button onClick={() => handleEditQuote(q)} className={styles.editBtn}>
//       Edit
//     </button>
//     <button onClick={() => handleDeleteQuote(q._id)} className={styles.deleteBtn}>
//       Delete
//     </button>
//   </div>

//   {q.fileType === "image" && q.fileUrl ? (
//   <img src={q.fileUrl} alt="Quote" className={styles.quoteImage} />
// ) : q.fileType === "pdf" && q.fileUrl ? (
//   <button
//     onClick={() => setPdfUrl(q.fileUrl)}
//     className={styles.pdfLink}
//   >
//     📖 View PDF
//   </button>
// ) : q.imageUrl ? (  // ✅ Support old images
//   <img src={q.imageUrl} alt="Quote" className={styles.quoteImage} />
// ) : q.text ? (
//   <p className={styles.quoteText}>
//     {q.text.split("\n").map((line, i) => (
//       <span key={i}>
//         {line}
//         <br />
//       </span>
//     ))}
//   </p>
// ) : (
//   <em>No content</em>
// )}



//   <div className={styles.quoteAuthor}>{book.author}</div>
//   <div className={styles.quoteDate}>{new Date(q.createdAt).toLocaleString()}</div>
// </div>

          <article
            key={q._id}
            className={`${styles.quoteCard} ${q.imageUrl ? styles.imageQuote : styles[`bg${idx % 5}`]}`}
          >
            <div className={styles.quoteActions}>
              <button
                type="button"
                onClick={() => handleToggleFavorite(q._id)}
                className={styles.favoriteBtn}
                aria-label={q.favorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                {q.favorite ? '★' : '☆'}
              </button>
              <button type="button" onClick={() => handleEditQuote(q)} className={styles.editBtn}>
                Edit
              </button>
              <button type="button" onClick={() => handleDeleteQuote(q._id)} className={styles.deleteBtn}>
                Delete
              </button>
            </div>

  {/* ------------------------------------------ */}
  {/* CLEAN, SAFE, STRICTLY VALID JSX CONDITIONALS */}
  {/* ------------------------------------------ */}

  {q.fileType === "image" && q.fileUrl && (
    <CloudinaryImage src={q.fileUrl} alt="Quote" width={800} className={styles.quoteImage} />
  )}

  {q.fileType === "pdf" && q.fileUrl && (
    <button
      onClick={() => setPdfUrl(q.fileUrl)}
      className={styles.pdfLink}
    >
      📖 View PDF
    </button>
  )}

  {/* Support old images */}
  {!q.fileType && q.imageUrl && (
    <CloudinaryImage src={q.imageUrl} alt="Quote" width={800} className={styles.quoteImage} />
  )}

  {/* Text quotes */}
  {q.text && (
    <p className={styles.quoteText}>
      {q.text.split("\n").map((line, i) => (
        <span key={i}>
          {line}
          <br />
        </span>
      ))}
    </p>
  )}

  {/* No content fallback */}
  {!q.fileType && !q.imageUrl && !q.text && (
    <em>No content</em>
  )}

            <div className={styles.quoteFooter}>
              <span className={styles.quoteAuthor}>{book.author}</span>
              <time className={styles.quoteDate} dateTime={q.createdAt}>
                {new Date(q.createdAt).toLocaleDateString()}
              </time>
            </div>
          </article>

          ))}

          {quotes.length === 0 && (
            <div className={styles.noQuotes}>No quotes yet.</div>
          )}
        </div>
        </section>

        <div className={styles.pagination}>
          <button
            type="button"
            disabled={quotesPage === 1}
            onClick={() => setQuotesPage(quotesPage - 1)}
            className={styles.pageBtn}
          >
            Previous
          </button>
          <span>Page {quotesPage}</span>
          <button
            type="button"
            disabled={quotesPage * quoteLimit >= quotesTotal}
            onClick={() => setQuotesPage(quotesPage + 1)}
            className={styles.pageBtn}
          >
            Next
          </button>
        </div>

        <section className={styles.bottomSection}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>Add to this book</p>
              <h2 className={styles.bottomTitle}>Create a quote</h2>
            </div>
          </div>

          <div className={styles.addQuote}>
            <label htmlFor="quote-text" className={styles.fieldLabel}>Quote text</label>
            <textarea
              id="quote-text"
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
              placeholder="Type or paste a quote..."
              className={styles.textarea}
              rows={4}
            />
            <label htmlFor="quote-file" className={styles.fieldLabel}>Attach an image or PDF</label>
            <input
              id="quote-file"
              type="file"
              accept="image/*,.pdf"
              ref={fileInputRef}
              onChange={(e) => setNewImage(e.target.files[0])}
              className={styles.fileInput}
            />
            <button type="button" onClick={handleAddQuote} className={styles.uploadBtn}>
              Add quote
            </button>
          </div>

          <div className={styles.exportPanel}>
            <p className={styles.exportTitle}>Export highlights</p>
            <p className={styles.exportText}>Download all saved quotes in your preferred format.</p>
            <div className={styles.buttons}>
              <button
                type="button"
                onClick={() => handleExport('txt')}
                className={`${styles.btn} ${styles.btnTxt}`}
              >
                TXT
              </button>
              <button
                type="button"
                onClick={() => handleExport('csv')}
                className={`${styles.btn} ${styles.btnCsv}`}
              >
                CSV
              </button>
              <button
                type="button"
                onClick={() => handleExport('pdf')}
                className={`${styles.btn} ${styles.btnPdf}`}
              >
                PDF
              </button>
            </div>
          </div>
        </section>
      </div>
      {pdfUrl && <PDFViewer url={pdfUrl} onClose={() => setPdfUrl(null)} />}
    </Layout>
  );
}
