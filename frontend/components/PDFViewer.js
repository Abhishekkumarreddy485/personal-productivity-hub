
"use client";

import dynamic from "next/dynamic";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import styles from "../styles/PDFViewer.module.css";

// PDF Worker Configuration
pdfjs.GlobalWorkerOptions.workerSrc =
  "/pdf.worker.min.js";

// Dynamically import flipbook (disable SSR)
const HTMLFlipBook = dynamic(
  () => import("react-pageflip"),
  { ssr: false, loading: () => <span>Loading flipbook...</span> }
);

const PDFPage = memo(function PDFPage({ pageNumber, width }) {
  return (
    <Page
      pageNumber={pageNumber}
      width={width}
      renderAnnotationLayer={false}
      renderTextLayer={false}
      loading={<span>Loading page...</span>}
    />
  );
});

export default function PDFViewer({ url, onClose }) {
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const audioRef = useRef(null);
  const flipBookRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  // =====================================
  // RESPONSIVE SCREEN DIMENSIONS
  // =====================================

  const [screenSize, setScreenSize] = useState({
    width: 1024,
    height: 768,
  });

  useEffect(() => {
    function updateScreenSize() {
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    updateScreenSize();

    window.addEventListener("resize", updateScreenSize);

    return () => {
      window.removeEventListener("resize", updateScreenSize);
    };
  }, []);

  // Detect mobile devices
  const isMobile = screenSize.width <= 768;

  // =====================================
  // MOBILE PDF DIMENSIONS
  // =====================================

  const mobileWidth = Math.max(
    240,
    Math.floor(
      Math.min(
        screenSize.width - 24,
        (screenSize.height - 100) * (650 / 900)
      )
    )
  );

  const mobileHeight = Math.max(
    330,
    Math.floor(mobileWidth * (900 / 650))
  );

  // =====================================
  // PAGE FLIP SOUND
  // =====================================

  useEffect(() => {
    // Prevent DOMMatrix error (client side)
    if (typeof window !== "undefined" && !window.DOMMatrix) {
      window.DOMMatrix =
        window.WebKitCSSMatrix ||
        window.MSCSSMatrix ||
        class {};
    }

    // Preload page flip sound
    audioRef.current = new Audio("/sounds/page-flip.mp3");
    audioRef.current.volume = 0.9;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // =====================================
  // PDF LOAD SUCCESS
  // =====================================

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
    setCurrentPage(0);
    setLoading(false);
  }

  function onDocumentLoadError(error) {
    console.error("Failed to load PDF", error);
    setError("Failed to load PDF.");
    setLoading(false);
  }

  const pages = useMemo(
    () =>
      Array.from({ length: numPages }, (_, i) => (
        <div key={`page_${i + 1}`} className={styles.page}>
          <PDFPage
            pageNumber={i + 1}
            width={
              isMobile
                ? Math.max(
                    100,
                    mobileWidth - (screenSize.width <= 599 ? 40 : 60)
                  )
                : undefined
            }
          />
        </div>
      )),
    [numPages, isMobile, mobileWidth, screenSize.width]
  );

  // =====================================
  // PAGE FLIP SOUND HANDLER
  // =====================================

  function handleFlip(e) {
    if (typeof e.data === "number") setCurrentPage(e.data);

    if (audioRef.current && typeof e.data === "number" && e.data !== 0) {
      audioRef.current.currentTime = 0;

      audioRef.current.play().catch((error) => {
        console.warn("Unable to play flip sound", error);
      });
    }
  }

  function handlePreviousPage() {
    const targetPage = Math.max(0, currentPage - 1);
    flipBookRef.current?.pageFlip?.()?.turnToPage(targetPage);
    setCurrentPage(targetPage);
  }

  function handleNextPage() {
    const targetPage = Math.min(numPages - 1, currentPage + 1);
    flipBookRef.current?.pageFlip?.()?.turnToPage(targetPage);
    setCurrentPage(targetPage);
  }

  // =====================================
  // MAIN PDF VIEWER
  // =====================================

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="PDF viewer"
    >
      <header className={styles.viewerHeader}>
        <div>
          <p className={styles.viewerKicker}>PDF viewer</p>
          <p className={styles.pageStatus} aria-live="polite">
            {numPages > 0 ? `Page ${currentPage + 1} of ${numPages}` : "Preparing document"}
          </p>
        </div>
        <button
          ref={closeButtonRef}
          onClick={onClose}
          className={styles.closeBtn}
          aria-label="Close PDF viewer"
        >
          <span aria-hidden="true">&times;</span>
          <span>Close</span>
        </button>
      </header>

      <div className={styles.viewerContainer}>
        {loading && (
          <div className={styles.loadingPanel} role="status">
            <span className={styles.spinner} aria-hidden="true" />
            <p className={styles.loadingText}>Loading PDF...</p>
          </div>
        )}

        {error && (
          <div className={styles.errorPanel} role="alert">
            <p>{error}</p>
            <button type="button" onClick={onClose}>Close viewer</button>
          </div>
        )}

        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
        >
          {numPages > 0 && (
            <HTMLFlipBook
              ref={flipBookRef}
              key={isMobile ? "mobile" : "desktop"}
              width={isMobile ? mobileWidth : 650}
              height={isMobile ? mobileHeight : 900}
              minWidth={isMobile ? 240 : 315}
              maxWidth={isMobile ? 768 : 1200}
              minHeight={isMobile ? 330 : 400}
              maxHeight={isMobile ? 1100 : 1536}
              drawShadow={true}
              maxShadowOpacity={0.6}
              showCover={true}
              usePortrait={isMobile}
              mobileScrollSupport={true}
              flippingTime={1000}
              startPage={0}
              showPageCorners={!isMobile}
              clickEventForward={true}
              className={styles.flipBook}
              onFlip={handleFlip}
            >
              {pages}
            </HTMLFlipBook>
          )}
        </Document>
      </div>

      {numPages > 0 && (
        <nav className={styles.viewerControls} aria-label="PDF page controls">
          <button
            type="button"
            onClick={handlePreviousPage}
            disabled={currentPage === 0}
            aria-label="Previous page"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Previous</span>
          </button>
          <span className={styles.controlStatus}>
            {currentPage + 1} / {numPages}
          </span>
          <button
            type="button"
            onClick={handleNextPage}
            disabled={currentPage >= numPages - 1}
            aria-label="Next page"
          >
            <span>Next</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </nav>
      )}
    </div>
  );
}
