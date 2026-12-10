import Link from 'next/link';

const NotFound = () => (
  <body>
    <main className="gate">
      <div className="gate-card">
        <p className="label">Not found</p>
        <h1>That page is not part of the brand platform.</h1>
        <div><Link className="btn solid" href="/">Back to Overview</Link></div>
      </div>
    </main>
  </body>
);

export default NotFound;
