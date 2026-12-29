import { useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Drug from './components/Drug.jsx';
import DrugDetails from './components/DrugDetails.jsx';
import { getDrugsByNdc } from './utilities/drugApi.js';
import './App.css';

function App() {
  // Keep search state in App so it survives navigating to a product and back.
  const [ndc, setNdc] = useState('');
  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const location = useLocation();

  async function handleSearch(event) {
    event.preventDefault(); // Prevent the form from reloading the page.
    setLoading(true);
    setError('');
    setDrugs([]);
    setSearched(false);

    try {
      // Await the API helper, then store its array of matching packages.
      const results = await getDrugsByNdc(ndc);
      setDrugs(results);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="site-header">
        <Link to="/" className="site-name">NDC Lookup</Link>
        <a href="https://open.fda.gov/apis/drug/ndc/" target="_blank" rel="noreferrer">openFDA data ↗</a>
      </header>

      <main>
        {/* The URL determines which page React displays. */}
        <Routes>
          <Route path="/" element={
            <>
              <section className="panel search-panel">
                <h1>Find a medication</h1>
                <p className="subtitle">Search the openFDA NDC Directory by medication package code.</p>

                <form onSubmit={handleSearch}>
                  <label htmlFor="ndc">National Drug Code (NDC)</label>
                  <div className="search-row">
                    {/* Controlled input: the displayed value comes from state. */}
                    <input
                      id="ndc"
                      type="text"
                      placeholder="#####-####-##"
                      value={ndc}
                      onChange={event => setNdc(event.target.value)}
                      pattern="[0-9]{5}-[0-9]{4}-[0-9]{2}"
                      title="Enter an NDC in 5-4-2 format"
                      maxLength={13}
                      aria-describedby="ndc-help"
                      autoComplete="off"
                      required
                      disabled={loading}
                    />
                    <button type="submit" disabled={loading}>
                      {loading ? 'Searching…' : 'Search'}
                    </button>
                  </div>
                  <p id="ndc-help" className="hint">Enter all 11 digits, including leading zeros and hyphens.</p>
                </form>
              </section>

              <section className="results" aria-live="polite">
                {loading && <p role="status">Searching openFDA…</p>}
                {error && <p className="message error" role="alert">{error}</p>}
                {searched && drugs.length === 0 && (
                  <p className="message">No matching package found. Check the NDC and try again.</p>
                )}

                {drugs.length > 0 && (
                  <>
                    <h2 className="results-heading">{drugs.length === 1 ? 'Search result' : 'Matching packages'}</h2>
                    {drugs.length > 1 && <p className="hint">This 11-digit NDC has multiple matches. Check each FDA package NDC on the detail page.</p>}
                    {/* map creates a preview card for each matching package. */}
                    {drugs.map(drug => (
                      <Drug key={`${drug.id}-${drug.packageNdc}`} drug={drug} />
                    ))}
                  </>
                )}
              </section>
            </>
          } />
          <Route
            path="/drug/:packageNdc/:productId"
            element={<DrugDetails key={location.pathname} drugs={drugs} />}
          />
          <Route path="*" element={<p>Page not found. <Link to="/">Return to search</Link>.</p>} />
        </Routes>
      </main>

      <footer>For programming practice and reference only. NDC listing does not establish FDA approval.</footer>
    </div>
  );
}

export default App;
