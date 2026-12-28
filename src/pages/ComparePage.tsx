import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { WreckComparer } from '../components/WreckComparer';
import { dataset } from '../data/db';

const COMPARE_FAQS = [
  {
    q: 'Why does the depth chart include both Linear and Log scales?',
    a: 'Shipwreck depths span more than three orders of magnitude—from Vasa (32 m) and USS Arizona (12 m) to USS Samuel B. Roberts (6,895 m). Linear scale shows true physical ocean depth proportions, while Log scale expands the sunlit 0–200 m shelf so shallow wrecks stay distinct against Scuba (40 m) and Statue of Liberty (93 m) benchmarks.',
  },
  {
    q: 'How do displacement and Gross Register Tonnage (GRT) differ?',
    a: 'Warships are measured by water displacement in metric or long tons, whereas merchant ships and liners are traditionally measured by enclosed internal volume in GRT or GT. Each card displays the vessel’s original unit label alongside numeric comparison bars.',
  },
  {
    q: 'What does discovery gap represent?',
    a: 'Discovery gap measures elapsed years between the sinking date and confirmed positive underwater identification or modern rediscovery (e.g., 73 years for RMS Titanic, 107 years for Endurance, and 328 years for Vasa).',
  },
];

export function ComparePage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Compare</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">True-Scale Ocean Column Tool</p>
        <h1>Compare Any Two Shipwrecks</h1>
        <p className="hero-lead">
          Place any two of the {dataset.counts.wrecks} shipwrecks in Wreck Index head to head across resting depth,
          hydrostatic pressure, hull length, displacement or tonnage, sinking year, casualties, survivors, and discovery
          history.
        </p>
      </header>

      <WreckComparer initialA="rms-titanic" initialB="uss-samuel-b-roberts" />

      <section className="editorial-card">
        <h2>How to Read Depth &amp; Vessel Comparisons</h2>
        <p>
          Comparing shipwrecks across three millennia highlights how starkly naval architecture and underwater recovery
          limits have changed. A 3,300-year-old Bronze Age merchantman like Uluburun measures just 15 m long in 50 m of
          Mediterranean water, whereas modern mega-cruise liner Costa Concordia spans 290.2 m—longer than RMS Titanic—and
          WWII destroyer escort USS Samuel B. Roberts sits nearly seven kilometers below the Philippine Sea under more
          than 680 atmospheres of pressure.
        </p>
        <p>
          Try classic head-to-head matchups inside the selectors above: <strong>RMS Titanic vs. HMHS Britannic</strong>{' '}
          (Olympic-class sisters separated by 3,680 m of water depth), <strong>Yamato vs. Bismarck</strong> (WWII titans),
          <strong> Endurance vs. HMS Terror</strong> (polar wooden hulls preserved by ice), or{' '}
          <strong>SS Edmund Fitzgerald vs. SS Andrea Doria</strong> (cold freshwater vs. North Atlantic dive icons).
        </p>
      </section>

      <FaqAccordion items={COMPARE_FAQS} />
    </div>
  );
}
