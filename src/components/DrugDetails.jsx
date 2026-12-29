import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getDrugByPackageNdc } from '../utilities/drugApi.js';

export default function DrugDetails({ drugs }) {
  // These parameters are taken from the URL defined in App.jsx.
  const { packageNdc, productId } = useParams();

  // Reuse the result we already fetched on the search page, if available.
  const cachedDrug = drugs.find(
    drug => drug.packageNdc === packageNdc && drug.id === productId
  );

  const [loadedDrug, setLoadedDrug] = useState(null);
  const [loading, setLoading] = useState(!cachedDrug);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cachedDrug) return;

    // Refreshing the page clears React state, so fetch the product again.
    const controller = new AbortController();

    async function loadDrug() {
      try {
        const result = await getDrugByPackageNdc(packageNdc, productId, controller.signal);
        if (!controller.signal.aborted) setLoadedDrug(result);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDrug();

    // Cancel the request if the user leaves before the response arrives.
    return () => controller.abort();
  }, [cachedDrug, packageNdc, productId]);

  const drug = cachedDrug || loadedDrug;

  return (
    <section>
      <Link className="back-link" to="/">← Back to search</Link>

      {loading && !cachedDrug && <p role="status">Loading product details…</p>}
      {error && <p className="message error" role="alert">{error}</p>}
      {!drug && !loading && !error && <p>Product not found.</p>}

      {drug && (
        <article className="panel details">
          <p className="eyebrow">Product details</p>
          <h1>{drug.genericName || 'Generic name unavailable'}</h1>
          <p className="subtitle">{drug.brandName || 'Brand name not listed'}</p>

          {/* Each pair contains a label and the corresponding API value. */}
          <dl className="detail-fields">
            <div><dt>NDC (11 digit)</dt><dd className="ndc">{drug.ndc}</dd></div>
            <div><dt>FDA package NDC</dt><dd className="ndc">{drug.packageNdc}</dd></div>
            <div><dt>Strength</dt><dd>{drug.strength || 'Not listed'}</dd></div>
            <div><dt>Dosage form</dt><dd>{drug.dosageForm || 'Not listed'}</dd></div>
            <div><dt>Route</dt><dd>{drug.route || 'Not listed'}</dd></div>
            <div><dt>Labeler</dt><dd>{drug.labeler || 'Not listed'}</dd></div>
            <div><dt>Product NDC</dt><dd>{drug.productNdc || 'Not listed'}</dd></div>
            <div><dt>Product type</dt><dd>{drug.productType || 'Not listed'}</dd></div>
            <div><dt>Marketing category</dt><dd>{drug.marketingCategory || 'Not listed'}</dd></div>
            <div><dt>Package description</dt><dd>{drug.packageDescription || 'Not listed'}</dd></div>
          </dl>
        </article>
      )}
    </section>
  );
}
