# FileSure company search

A responsive, static demo directory built from the supplied 600 fictional company records. All 90 former names are searchable. Bookmarks stay in the current browser’s local storage.

## Run or host

Open `dist/index.html` directly, or run `python -m http.server 8080 --directory dist` from this folder and visit http://localhost:8080/. Publish the contents of `dist/` to any static host. The app includes its font, artwork and data and has no package installation or backend.

## Search behaviour

- An empty query browses the directory by incorporation date, newest first. Typing switches to ranked matches. Filters and sorting work with or without text.
- A company number (CIN) can include spaces, hyphens or a leading CIN label. The last six digits are also searchable. Exact matches rank above nearby numbers.
- Name matching handles case, punctuation, spaces, reordered words and common abbreviations such as Pvt Ltd. It scores current and former names separately and labels matches on former names. Distinctive terms carry more weight than common legal suffixes.
- Bounded edit distance counts an adjacent transposition as one edit. Short terms use stricter limits to avoid unrelated results. A query over 120 characters shows a prompt to shorten it.
- Each company has a separate record keyed by its CIN. Open a row for its exact paid-up capital, former name when present and copy controls. URL parameters preserve the search, filters, page and open record.
- Try `Manthn Logistics`, `Harbourly Electricals` and `U16488TG1997PTC100684`. The last example has a single incorrect digit.

## Maintain

Run `node tests/search.test.cjs` from this directory to check the search against all supplied rows, including typo variants and filter combinations. The tests target this dataset. To regenerate the browser data file, run `python scripts/import.py companies.csv` with a CSV using the original columns. The script rejects missing or duplicate CINs. The page summary describes the supplied dataset.

The custom skyline is in `dist/mumbai.svg`. Run `python scripts/skyline.py` to regenerate it. The page uses the locally bundled Geist typeface. Its SIL Open Font License is in `dist/fonts/geist-OFL.txt`. The previous Inter typeface and its license remain in `dist/fonts/`.

This demonstration uses fictional company records and makes no live registry requests.
