# ml/ — data and models (Phase 3)

Python runs from the environments in `%USERPROFILE%\dev\envs`, always with `-I`
(dataset files are untrusted). `ml/data/` is not committed.

## Order of the steps

Run from the project folder.

| Step | Task | Command |
|---|---|---|
| 1 | `P3-04` check every PDF page's text layer | `node server/scripts/check-pdf-text.js dataset` |
| 2 | `P3-04` render failed pages (`lecture` env, PyMuPDF) | `python -I dataset/scripts/render_pages.py dataset` |
| 3 | `P3-04` OCR failed pages, rebuild their text | `node server/scripts/ocr-pdf-pages.js dataset` |
| 4 | `P3-04` record pages and OCR in `manifest.csv` | `python -I dataset/scripts/update_pdf_notes.py dataset` |
| 5 | `P3-01` fill templates with fake data | `python -I ml/src/fill_templates.py dataset` |
| 6 | `P3-03` split all texts into clauses | `node server/scripts/export-clauses.js dataset ml/data/clauses.jsonl` |
| 7 | `P3-09` train / val / test by template | `python -I ml/src/build_splits.py dataset ml/data/splits.json` |
| 8 | `P3-10` train and export Model A | run `notebooks/01_type_classifier.ipynb` (`data-science` env) |

Node commands run on Node 22 (`fnm exec --using=22 -- ...`).

## Outputs

| File | Committed | Used by |
|---|---|---|
| `dataset/filled/<type>/*.txt`, `filled.csv` | no | steps 6–8 |
| `ml/data/clauses.jsonl` | no | labeling (`P3-05`–`P3-07`) |
| `ml/data/splits.json` | no | notebooks |
| `server/ml-models/type-classifier.json` | yes | `typeClassifier.js` |
| `server/tests/fixtures/type-parity.json` | yes | parity test (`P3-11`) |
| `ml/reports/01_type_classifier.md` | yes | report, defense |

## Checks

```
fnm exec --using=22 -- cmd /c "cd server && npm test -- typeClassifier clauseSplitter pdfText"
%USERPROFILE%\dev\envs\data-science\Scripts\python.exe -m pytest --nbmake <copy of the notebook>
```

To run a copy of a notebook outside `ml/notebooks/`, set `IQRA_ROOT` to the project folder.
