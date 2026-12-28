import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { dataset } from '../data/db';
import { formatListMetric, getListWrecks, WRECK_LISTS } from '../data/lists';

const LISTS_FAQS = [
  {
    q: 'How are Wreck Index Top 10 rankings compiled?',
    a: 'Every list queries our normalized SQLite database directly—sorting by confirmed seabed depth, fatality estimates, hull length, standard displacement, or sinking year depending on the theme.',
  },
  {
    q: 'Are unconfirmed approximate locations excluded from the Deepest Wrecks list?',
    a: 'Yes. The Deepest Confirmed Shipwrecks list excludes location-approximate entries such as RMS Laconia and K-129 so every entry represents a visually confirmed wreck coordinate.',
  },
  {
    q: 'Do diveable wrecks automatically allow open recreational access?',
    a: 'No. Some shallow wrecks require technical trimix certification (such as SS Andrea Doria at 73 m) or heritage agency permits (such as HMHS Britannic and protected archaeological zones).',
  },
];

export function ListsIndexPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Top 10 Lists</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">Curated Maritime Collections</p>
        <h1>Wreck Index Top 10 Lists</h1>
        <p className="hero-lead">
          Eight ranked collections drawn directly from our normalized {dataset.counts.wrecks}-wreck database—comparing
          record abyssal depths, maritime tragedies, grand ocean liners, WWII capital ships, Great Lakes freighters,
          ancient treasure galleons, polar expeditions, and diveable classics.
        </p>
      </header>

      <div className="lists-hub-grid">
        {WRECK_LISTS.map((list) => {
          const top3 = getListWrecks(list.id).slice(0, 3);
          return (
            <article key={list.id} className="panel-card list-hub-card">
              <span className="eyebrow">{list.eyebrow}</span>
              <h2><Link to={`/lists/${list.id}/`}>{list.title}</Link></h2>
              <p className="muted">{list.shortDesc}</p>
              <ol className="rank-list">
                {top3.map((w) => (
                  <li key={w.id}>
                    <Link to={`/wrecks/${w.id}/`}>{w.name}</Link>
                    <span className="mono muted">{formatListMetric(w, list.metricKey)}</span>
                  </li>
                ))}
              </ol>
              <p className="panel-foot-link">
                <Link to={`/lists/${list.id}/`}>View Full Top 10 &amp; Map &rarr;</Link>
              </p>
            </article>
          );
        })}
      </div>

      <section className="editorial-card">
        <h2>Why Multiple Lenses Matter in Maritime History</h2>
        <p>
          No single number defines the world’s most significant shipwreck. A 15-meter Bronze Age hull carrying copper
          and tin ingots transforms our understanding of ancient diplomacy as profoundly as a 263-meter dreadnought
          resting beneath the East China Sea. Organizing Wreck Index into eight distinct Top 10 rankings illuminates
          how depth, human loss, naval firepower, freshwater preservation, polar ice, and diving accessibility shape the
          stories preserved beneath the waves.
        </p>
      </section>

      <FaqAccordion items={LISTS_FAQS} />
    </div>
  );
}
