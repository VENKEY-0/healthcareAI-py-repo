# MediCheck API Endpoints

Base URL: `http://localhost:5000`

## `GET /health`
Returns health status.

## `GET /drug/autocomplete?q=<partial>`
Returns up to 8 matching drug name suggestions from OpenFDA.

Example: `GET /drug/autocomplete?q=ibupro`

Response:
```json
["Ibuprofen", "Ibuprofen Dye Free", "Ibuprofen PM"]
```

Notes:
- Minimum query length: 2 characters
- Debounced on the frontend (350 ms)
- Queries both `brand_name` and `generic_name` fields

## `GET /drug/:name`
Fetches drug information from OpenFDA and caches it in MongoDB when available.

Example: `GET /drug/ibuprofen`

Success response:
```json
{
  "drug_name": "Ibuprofen Dye Free",
  "age_limit": "Pediatric guidance not specified. Geriatric guidance not specified.",
  "dosage": "Directions do not take more than directed...",
  "who_can_take": "Uses temporarily relieves minor aches and pains...",
  "warnings": "Warnings Allergy alert: Ibuprofen may cause a severe allergic reaction...",
  "side_effects": "Side effects not listed."
}
```

Missing drug data:
- Status: `404`
- Body:
```json
{
  "message": "Drug data not found in OpenFDA.",
  "drug_name": "notarealdrugxyz123"
}
```

OpenFDA failure:
- Status: `502`
- Body:
```json
{
  "message": "Failed to fetch data from OpenFDA.",
  "details": "<error detail>"
}
```

## `GET /drug/autocomplete?q=<partial>`
Returns up to 8 matching drug name suggestions from OpenFDA.

Example: `GET /drug/autocomplete?q=ibupro`

Response:
```json
["Ibuprofen", "Ibuprofen Dye Free", "Ibuprofen PM"]
```

Notes:
- Minimum query length: 2 characters
- Debounced on the frontend (350 ms)
- Queries both `brand_name` and `generic_name` fields

