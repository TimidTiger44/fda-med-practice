import { Link } from 'react-router-dom';

// A link makes the entire preview card clickable, including by keyboard.
export default function Drug({ drug }) {
  return (
    <Link
      className="drug-card"
      to={`/drug/${drug.packageNdc}/${encodeURIComponent(drug.id)}`}
    >
      <div className="card-heading">
        <h2>{drug.genericName || 'Generic name unavailable'}</h2>
        <span aria-hidden="true">→</span>
      </div>
      <dl className="drug-fields">
        <div>
          <dt>Brand name</dt>
          <dd>{drug.brandName || 'Not listed'}</dd>
        </div>
        <div>
          <dt>Strength</dt>
          <dd>{drug.strength || 'Not listed'}</dd>
        </div>
        <div>
          <dt>NDC</dt>
          <dd className="ndc">{drug.ndc}</dd>
        </div>
      </dl>
      <span className="card-action">View product details</span>
    </Link>
  );
}
