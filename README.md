# NDC Lookup — React practice app

A simple React frontend that searches the public openFDA Drug NDC Directory.

## Start the app

1. Open this project folder in a terminal.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL Vite prints.

Use Node.js 22.12+ or a current compatible Node version. No API key or Django server is required for this version. A live internet connection is required to look up medicines.

## How the files fit together

- `src/App.jsx`: form, controlled input, search state, loading/errors, rendering results and routes.
- `src/utilities/ndc.js`: translates the 11-digit search format to possible FDA package codes.
- `src/utilities/drugApi.js`: constructs the API URL, fetches JSON, filters exact package matches, and creates smaller drug objects.
- `src/components/Drug.jsx`: clickable result card.
- `src/components/DrugDetails.jsx`: product detail page. It reuses the fetched result and can fetch it again after a refresh.
- `src/main.jsx`: wraps the app in React Router's HashRouter.
- `src/App.css`, `src/index.css`: responsive layout and base styles.

Start with App.jsx, then follow the imported API helper and the Drug component. The request goes to `https://api.fda.gov/drug/ndc.json`. The NDC Directory is not the same as the drug labeling endpoint. The detail page displays the additional information available in the NDC response rather than clinical instructions.

## NDC formats

The form requires 5-4-2 (11 digits). The FDA directory uses 10-digit package NDCs in several layouts; when more than one conversion could match, the app shows all matching packages rather than guessing. The detail page shows both the entered-style NDC and the FDA package NDC.

## Checks

Run `npm run build`, `npm run lint`, and `npm test` (mocked API tests).

## References

- [NDC API field reference](https://open.fda.gov/apis/drug/ndc/searchable-fields/)
- [FDA NDC format background](https://www.fda.gov/drugs/development-approval-process-drugs/national-drug-code-database-background-information)

For programming practice only; NDC listing does not mean that a drug is FDA-approved.
