# 04 — OCR on phone-like photos (`P3-14`, simulated)

50 pages from dataset PDFs whose text layer passed the P3-04 check. Each page is read by
`tesseract.js` (the pipeline's `ocr.js`) as a 200 dpi scan and as a simulated phone photo (tilt up to 4°,
perspective, uneven light, shadow band, blur, noise, JPEG 60–80). The reference is the page's text layer
(unpdf, NFKC). CER compares letters and digits only. **Simulated photos, not real ones.**

| Measure | Pages | Median CER | Mean CER |
|---|---|---|---|
| Clean scan vs text layer, all pages | 50 | 0.331 | 1.559 |
| Photo vs text layer, all pages | 50 | 0.430 | 1.801 |
| Clean scan vs text layer, reliable pages (clean CER ≤ 0.35) | 29 | 0.201 | 0.213 |
| Photo vs text layer, reliable pages | 29 | 0.346 | 0.353 |
| **Photo vs clean scan reading** (camera effect only) | 50 | 0.314 | 0.565 |

Median OCR confidence: clean 79, photo 67.
Median time per page: 1.6 s.

| Page | Type | CER clean | CER photo | Photo vs clean | Confidence photo |
|---|---|---|---|---|---|
| elpai_316-p1 | court | 0.376 | 0.371 | 0.352 | 64 |
| bm_wallet-p7 | bank | 0.943 | 0.893 | 0.765 | 43 |
| elpai_347-p1 | court | 0.325 | 0.471 | 0.392 | 68 |
| elpai_336-p1 | court | 0.351 | 0.322 | 0.299 | 64 |
| elpai_167-p2 | court | 0.147 | 0.154 | 0.159 | 73 |
| elpai_340-p2 | court | 0.498 | 0.733 | 0.634 | 51 |
| elpai_168-p2 | court | 0.112 | 0.430 | 0.410 | 67 |
| elpai_173-p2 | court | 0.151 | 0.244 | 0.140 | 76 |
| elpai_242-p2 | court | 0.192 | 0.455 | 0.401 | 72 |
| bdc_qcash-p9 | bank | 0.013 | 0.119 | 0.110 | 83 |
| elpai_163-p2 | court | 0.128 | 0.154 | 0.076 | 78 |
| elpai_336-p2 | court | 0.215 | 0.283 | 0.118 | 79 |
| elpai_346-p1 | court | 0.288 | 0.313 | 0.300 | 62 |
| nbe_prepaid-p1 | bank | 1.300 | 20.400 | 12.122 | 35 |
| elpai_322-p2 | court | 0.197 | 0.501 | 0.396 | 72 |
| court_07-p1 | court | 8.893 | 8.787 | 0.267 | 64 |
| elpai_249-p1 | court | 11.091 | 9.561 | 0.312 | 61 |
| court_03-p2 | court | 0.594 | 0.703 | 0.557 | 43 |
| elpai_166-p2 | court | 0.156 | 0.592 | 0.599 | 64 |
| elpai_177-p1 | court | 0.335 | 0.346 | 0.310 | 66 |
| elpai_326-p2 | court | 0.305 | 0.265 | 0.289 | 68 |
| court_08-p2 | court | 0.269 | 0.614 | 0.567 | 44 |
| elpai_172-p2 | court | 0.119 | 0.273 | 0.183 | 85 |
| elpai_321-p2 | court | 0.678 | 0.364 | 0.305 | 64 |
| elpai_211-p2 | court | 0.164 | 0.162 | 0.062 | 83 |
| elpai_165-p1 | court | 0.424 | 0.456 | 0.342 | 68 |
| elpai_327-p1 | court | 0.299 | 0.471 | 0.472 | 68 |
| elpai_238-p1 | court | 7.126 | 5.117 | 0.394 | 57 |
| elpai_206-p1 | court | 0.324 | 0.398 | 0.370 | 67 |
| bdc_corporate_card-p1 | bank | 0.248 | 0.266 | 0.118 | 73 |
| elpai_204-p1 | court | 0.428 | 0.379 | 0.259 | 68 |
| elpai_165-p2 | court | 7.894 | 6.923 | 0.181 | 78 |
| elpai_335-p1 | court | 0.412 | 0.554 | 0.381 | 62 |
| elpai_210-p1 | court | 0.331 | 0.629 | 0.583 | 55 |
| elpai_174-p1 | court | 0.349 | 0.464 | 0.355 | 74 |
| elpai_315-p2 | court | 0.393 | 0.445 | 0.202 | 68 |
| hsbc_insurance-p37 | bank | 28.295 | 21.833 | 0.576 | 57 |
| elpai_323-p1 | court | 0.447 | 0.437 | 0.352 | 69 |
| elpai_314-p2 | court | 0.157 | 0.122 | 0.121 | 82 |
| elpai_208-p2 | court | 0.146 | 0.475 | 0.469 | 55 |
| elpai_314-p1 | court | 0.354 | 0.497 | 0.399 | 59 |
| elpai_335-p2 | court | 0.201 | 0.346 | 0.314 | 79 |
| elpai_175-p1 | court | 0.427 | 0.350 | 0.302 | 65 |
| elpai_218-p1 | court | 0.377 | 0.272 | 0.213 | 79 |
| court_09-p1 | court | 0.293 | 0.317 | 0.249 | 67 |
| elpai_242-p1 | court | 0.464 | 0.408 | 0.301 | 63 |
| elpai_318-p2 | court | 0.229 | 0.377 | 0.374 | 63 |
| elpai_318-p1 | court | 0.346 | 0.485 | 0.310 | 64 |
| elpai_154-p1 | court | 0.111 | 0.378 | 0.342 | 61 |
| bdc_qcash-p12 | bank | 0.020 | 0.124 | 0.125 | 72 |
