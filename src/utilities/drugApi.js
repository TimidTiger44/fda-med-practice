import { formatNdc, getNdcCandidates } from './ndc.js';

const baseUrl = 'https://api.fda.gov/drug/ndc.json';

// Turn one FDA result and its matching package into a simpler object.
// This keeps the API's nested structure out of the React components.
function formatDrug(product, pack) {
  const ingredients = product.active_ingredients ?? [];

  return {
    id: product.product_id,
    brandName: product.brand_name,
    genericName: product.generic_name,
    strength: ingredients.map(ingredient => 
      [ingredient.name, ingredient.strength].filter(Boolean).join(': ')
    ).filter(Boolean).join('; '),
    ndc: formatNdc(pack.package_ndc),
    packageNdc: pack.package_ndc,
    productNdc: product.product_ndc,
    dosageForm: product.dosage_form,
    route: product.route?.join(', '),
    labeler: product.labeler_name,
    productType: product.product_type,
    packageDescription: pack.description,
    marketingCategory: product.marketing_category,
  };
}

// Shared fetching logic for both the search and the detail page.
async function fetchPackages(candidates, signal) {
  if (candidates.length === 0) return [];

  const url = new URL(baseUrl);

  // Search the package NDC, not product_ndc (which lacks the package segment).
  const search = candidates
    .map(ndc => `packaging.package_ndc:"${ndc}"`)
    .join(' OR ');

  url.searchParams.set('search', search);
  url.searchParams.set('limit', '100');

  const response = await fetch(url, { signal });

  // openFDA responds with 404 when it has no matching records.
  if (response.status === 404) return [];
  if (!response.ok) {
    throw new Error(`openFDA request failed (HTTP ${response.status}).`);
  }

  const data = await response.json();

  // A product can have several package sizes. Only keep exact package matches.
  return (data.results ?? []).flatMap(product =>
    (product.packaging ?? [])
      .filter(pack => candidates.includes(pack.package_ndc))
      .map(pack => formatDrug(product, pack))
  );
}

export async function getDrugsByNdc(ndc, signal) {
  return fetchPackages(getNdcCandidates(ndc.trim()), signal);
}

// Used if the detail page is opened directly or refreshed.
export async function getDrugByPackageNdc(packageNdc, productId, signal) {
  // Validate the route parameter before including it in an API query.
  const validPackage = /^(?:\d{4}-\d{4}-\d{2}|\d{5}-\d{3}-\d{2}|\d{5}-\d{4}-\d)$/.test(packageNdc);
  if (!validPackage) return null;

  const drugs = await fetchPackages([packageNdc], signal);
  return drugs.find(drug => drug.id === productId) ?? null;
}
