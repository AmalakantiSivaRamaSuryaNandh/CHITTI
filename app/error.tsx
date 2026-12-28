"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="panel">
      <h1>Could not open this page</h1>
      <p>
        Check the local server and database. Your saved data has not been reset.
      </p>
      <button onClick={reset}>Retry</button> ·{" "}
      <a href="/settings/recovery">Recovery</a>
    </section>
  );
}
