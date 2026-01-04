### Workflow (objective, repeatable)

This repo is structured so **metadata is explicit** and analysis is reproducible.

### 1) Build + validate the document manifest

The manifest is the “source of truth” for document metadata:

- `doc_id`: stable identifier (derived from file path + file hash)
- `author/category/subcategory`: derived from folder layout (auditable)
- counts and hashes for sanity checks

Run:

```bash
python3 scripts/build_documents_manifest.py
python3 scripts/validate_documents_manifest.py
```

### 2) Run the pipeline

This produces:

- `data/processed/processed_chunks_metadata.csv`
- `data/processed/feature_matrices/*.csv`
- `results/*.csv`

Run:

```bash
python3 src/pipeline.py
```

### 3) Generate the dashboard data

This produces:

- `public/data.js`
- `results/data.js`

Run:

```bash
python3 -c "from src.export_web_data import export_data; export_data('public/data.js'); export_data('results/data.js')"
```

### 4) Serve the dashboard

Run:

```bash
python3 scripts/serve_dashboard.py --public
# or
python3 scripts/serve_dashboard.py --results
```


