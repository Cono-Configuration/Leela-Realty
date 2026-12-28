import Link from 'next/link';
import '@/components/ui/Button.css';

export default function NotFound() {
  return (
    <section className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
      <div className="container" style={{ textAlign: 'center', maxWidth: '600px' }}>
        <span
          style={{
            display: 'block',
            fontSize: '0.8rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'var(--gold-text-light)',
            fontWeight: 600,
            marginBottom: '0.75rem',
          }}
        >
          404 — Page Not Found
        </span>
        <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3rem)', marginBottom: '1rem' }}>
          This page could not be found
        </h1>
        <p style={{ color: 'var(--text-muted-light)', lineHeight: 1.65, marginBottom: '2rem' }}>
          Explore our residential and commercial projects in Palghar or return to the home page.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link href="/projects" className="btn btn-outline">
            View Projects
          </Link>
        </div>
      </div>
    </section>
  );
}
