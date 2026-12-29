// Keep NDCs as strings: leading zeroes are significant.
export const ndcPattern = /^\d{5}-\d{4}-\d{2}$/;

// The user's 11-digit NDC may have a padding zero in any of its three
// segments. openFDA stores the original 10-digit package NDC instead.
export function getNdcCandidates(ndc) {
  if (!ndcPattern.test(ndc)) {
    throw new Error('Enter an NDC in #####-####-## format.');
  }

  const [labeler, product, pack] = ndc.split('-');
  const candidates = [];

  // FDA's three 10-digit formats: 4-4-2, 5-3-2 and 5-4-1.
  if (labeler.startsWith('0')) {
    candidates.push(`${labeler.slice(1)}-${product}-${pack}`);
  }
  if (product.startsWith('0')) {
    candidates.push(`${labeler}-${product.slice(1)}-${pack}`);
  }
  if (pack.startsWith('0')) {
    candidates.push(`${labeler}-${product}-${pack.slice(1)}`);
  }

  // More than one conversion can be valid. Search all possibilities.
  return candidates;
}

// Convert the FDA's package NDC back to the familiar 5-4-2 format.
export function formatNdc(packageNdc) {
  const [labeler, product, pack] = packageNdc.split('-');
  return [labeler.padStart(5, '0'), product.padStart(4, '0'), pack.padStart(2, '0')].join('-');
}
