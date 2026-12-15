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


  // 👇 ref for file input
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (id) {
      fetchBook();
      fetchQuotes();
    }
  }, [id, quotesPage]);

  async function fetchBook() {
    try {
      setBook(await booksService.get(id));
    } catch (err) {
      console.error(err);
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
      <div className={styles.container}>
        <div className={styles.coverWrapper}>
          <CloudinaryImage
            src={book.coverImageUrl || '/placeholder.png'}
            alt={book.title}
            width={600}
            className={styles.coverImage}
          />
        </div>
        <div className={styles.content}>
          <h2 className={styles.title}>{book.title}</h2>
          <p className={styles.meta}>
            {book.author} • {book.year}
          </p>
          <p className={styles.summary}>{book.summary}</p>
        </div>
      </div>

      <section className={styles.quotesSection}>
        <h3 className={styles.quotesTitle}>Quotes</h3>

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

          <div
  key={q._id}
  className={`${styles.quoteCard} ${q.imageUrl ? styles.imageQuote : styles[`bg${idx % 5}`]}`}
>
  <div className={styles.quoteActions}>
    <button onClick={() => handleToggleFavorite(q._id)} className={styles.favoriteBtn}>
      {q.favorite ? '★' : '☆'}
    </button>
    <button onClick={() => handleEditQuote(q)} className={styles.editBtn}>
      Edit
    </button>
    <button onClick={() => handleDeleteQuote(q._id)} className={styles.deleteBtn}>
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

  <div className={styles.quoteAuthor}>{book.author}</div>
  <div className={styles.quoteDate}>{new Date(q.createdAt).toLocaleString()}</div>
</div>


          ))}

          {quotes.length === 0 && (
            <div className={styles.noQuotes}>No quotes yet.</div>
          )}
        </div>
      </section>

      <div className={styles.pagination}>
        <button
          disabled={quotesPage === 1}
          onClick={() => setQuotesPage(quotesPage - 1)}
          className={styles.pageBtn}
        >
          Prev
        </button>
        <button
          disabled={quotesPage * quoteLimit >= quotesTotal}
          onClick={() => setQuotesPage(quotesPage + 1)}
          className={styles.pageBtn}
        >
          Next
        </button>
      </div>

      {/* Bottom input & export section */}
      <div className={styles.bottomSection}>
        <div className={styles.addQuote}>
          <textarea
            value={newQuote}
            onChange={(e) => setNewQuote(e.target.value)}
            placeholder="Type or paste a quote..."
            className={styles.textarea}
            rows={3}
          />
          <input
            type="file"
            accept="image/*,.pdf"
            ref={fileInputRef} // 👈 ref here
            onChange={(e) => setNewImage(e.target.files[0])}
          />
          <button onClick={handleAddQuote} className={styles.uploadBtn}>
            Upload Quote
          </button>
        </div>

        <div className={styles.buttons}>
          <button
            onClick={() => handleExport('txt')}
            className={`${styles.btn} ${styles.btnTxt}`}
          >
            Export TXT
          </button>
          <button
            onClick={() => handleExport('csv')}
            className={`${styles.btn} ${styles.btnCsv}`}
          >
            Export CSV
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className={`${styles.btn} ${styles.btnPdf}`}
          >
            Export PDF
          </button>
        </div>
      </div>
      {pdfUrl && <PDFViewer url={pdfUrl} onClose={() => setPdfUrl(null)} />}
    </Layout>
  );
}
