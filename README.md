# Germany Tax Return Helper

A lightweight local-first app for preparing an annual German income tax return for one person or the whole family. It helps a household describe their situation, estimates likely ELSTER form families, generates a document checklist, and stores uploaded documents locally in the browser.

## What it does

- Guides the user through common German income-tax situations such as employment, capital income, rental income, pensions, self-employment, children, household services, and foreign connections.
- Supports a family workflow with spouse or civil-partner details, joint filing context, child counts, and family-level document collection.
- Suggests likely form families like `ESt 1 A`, `Anlage N`, `Anlage Kind`, `Anlage KAP`, `Anlage V`, `Anlage R`, `Anlage Sonderausgaben`, `Anlage Vorsorgeaufwand`, and others.
- Generates tailored document requests and explicitly asks for uploads that match the taxpayer's situation.
- Allows key facts for several common items to be entered directly in the document cards when a file is not available yet.
- Stores questionnaire answers in `localStorage` and uploaded files in browser `IndexedDB`.
- Offers a live action plan, profile summary, upload progress, and a JSON export for filing preparation.
- Includes a dashboard with a rough refund-potential estimate based on user-entered amounts and a plain-language explanation of the official ELSTER data-retrieval path.
- Includes a self-filing guide for people who want to complete the return themselves in Mein ELSTER, with official links for registration, pre-filled data, receipt handling, and notice comparison.
- Supports optional Google Drive imports through Google Picker when you provide your own Google API key, OAuth client ID, and Cloud project number.
- Treats each selected tax year as a fresh checklist so progress from one year does not silently carry into another.
- Exports a JSON summary that can be used while completing the return in Mein ELSTER or with a tax adviser.

## Important limits

- This app does not submit tax returns to ELSTER.
- Uploaded files are not sent anywhere; they stay on the same device in the browser's local storage area.
- Direct-entry fields are a convenience for preparation and do not replace the need to keep evidence where the Finanzamt may later request it.
- Google Drive import requires your own Google Cloud configuration and user consent in the browser popup.
- This is preparation support, not legal or tax advice.

## Run locally

Start the included no-dependency server:

```bash
npm start
```

Or serve the folder with any other static file server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

If you use `npm start`, open `http://127.0.0.1:4173`.

## Google Drive import setup

To use the Google Drive import feature in the dashboard, create the following in Google Cloud:

- a project with the Google Picker API enabled
- a web OAuth client ID with the app origin listed under authorized JavaScript origins
- an API key restricted to the Picker/Drive use case
- the Google Cloud project number, used as the Picker app ID

Then paste the API key, OAuth client ID, and project number into the app's Google Drive section and click `Connect Google Drive`.

Imported Google Drive files are copied into the app's local browser storage. Regular Drive files are downloaded directly, while Google Docs, Sheets, and Slides are imported as PDF when export is available.

## Research basis

The app's structure is based on official German tax-administration sources as checked on April 12, 2026:

- ELSTER help for the 2025 income tax return and annex overview:
  `https://www.elster.de/eportal/helpGlobal?themaGlobal=help_est_ufa_10_2025`
- ELSTER pre-filled tax return data scope:
  `https://www.elster.de/eportal/infoseite/belegabruf_%28privatpersonen%29`
- ELSTER form availability dates:
  `https://www.elster.de/eportal/infoseite/bereitstellungstermine?locale=de_DE`
- ELSTER document upload and document-management guidance:
  `https://www.portal.elster.de/eportal/infoseite/meinelsterplus?locale=de_DE`
  `https://www.elster.de/eportal/helpGlobal?themaGlobal=help_meine_belege`
- Germany’s filing deadline rule in `§ 149 AO`:
  `https://www.gesetze-im-internet.de/ao_1977/__149.html`

## Current assumptions

- The app targets private annual German income tax returns, not VAT or full business accounting workflows.
- The form recommendations are heuristic. Real filing obligations depend on the user’s exact facts, tax status, and current law.
- Where the app asks for documents, some items may already be available through ELSTER’s pre-filled return service. The app keeps asking for them anyway so the user can verify the transmitted data against their own records.
- Uploaded files are stored locally by the browser, so the app is best treated as a single-device organizer rather than a synced document vault.
