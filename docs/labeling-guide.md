# Labeling guide — the 12 risks

Milestone M1, task `P1-07`. Used for `P3-06` (human review of Gemini pre-labels), `P3-08` (gold test set) and by reviewers in the app. The codes are frozen in `PLAN.en.md` 5.6.

## Contents

1. What we label
2. General rules
3. The 12 risks (definition, signals, two positive and one negative example from the dataset)
4. Edge cases
5. Severity
6. `labels.csv` format and agreement check

---

## 1. What we label

- **Unit:** one clause, exactly as the JS splitter (`clauseSplitter.js`, `P3-02`) cut it. Do not merge or split clauses while labeling; write a note instead.
- **Labels:** zero or more of the 12 codes. A clause with none of them is `none`.
- **Multi-label:** a clause can carry several codes (e.g. a renewal clause that also sets a notice period gets `auto_renewal` and `notice_period`).
- **Question to ask:** "Does this clause create a cost, a lost right, a deadline or a forced outcome **for the person reading the document**?" If yes, which kind?

Examples below are quoted from `dataset/text` (public blank templates; dots are blanks in the template). The file id is in brackets. Quotes are shortened with «…».

---

## 2. General rules

1. **Label the effect, not the word.** «إخلاء المسئولية» (disclaimer) is not eviction; «منافسة» in a confidentiality line is not a non-compete.
2. **Blanks still count.** «تعويض اتفاقي وقدره ……» is a penalty clause even though the amount is empty.
3. **Headings alone are `none`.** A line like «البند السادس (عدم المنافسة)» with no body gets `none`; its body gets the label. (The splitter normally keeps a heading with its body.)
4. **Court papers:** label what affects the person the paper is addressed to: hearing dates and objection or appeal periods (`legal_deadline`), demands with a threatened action (`termination_eviction`, `late_fee` …). Recitals of past facts («وحيث إن المعلن إليه امتنع…») are `none`.
5. **Quoted law counts only when it binds the reader now.** «للزوجة الاعتراض … خلال ثلاثين يوما» in a notice to that wife is `legal_deadline`. A general legal argument quoted to support a claim is `none`.
6. **Both sides:** label a risk even when it binds the other party, if the reader could be that party (most templates do not say who the user is). Note "binds party 1" in `notes`.
7. **When unsure between two codes,** give both and write the doubt in `notes`. When unsure whether it is a risk at all, label it and set `uncertain = 1`.
8. **Never label from memory of the template.** Read the clause text in front of you.

---

## 3. The 12 risks

### 3.1 `penalty_clause` — شرط جزائي

**Definition:** a fixed amount (or a fixed formula) that one party must pay if they break an obligation, agreed in advance as compensation.

**Signals:** «شرط جزائي»، «تعويض اتفاقي»، «يلتزم بأن يدفع … مبلغ … تعويضا»، «لا يخضع لتقدير القضاء».

| | Example | Label |
|---|---|---|
| Positive | «…يلزم بأن يدفع للطرف الاحر تعويض اتفاقي وقدره ……… ولا يخضع هذا التعويض لتقدير القضاء…» [`elpai_391`] | `penalty_clause` |
| Positive | «…لمدة خمس سنوات وإلا التزم بأن يدفع له مبلغ……. فقط……. تعويضا اتفاقيا.» [`lawhub_6093`, employment] | `penalty_clause`, `non_compete` |
| Negative | «…يلتزم بدفع غرامة تأخير قدرها …….% عن كل يوم تأخير، وبحد أقصى …….%…» [`elpai_13707`] | `late_fee` (charged per day of delay, not a fixed sum for a breach) |

### 3.2 `auto_renewal` — تجديد تلقائي

**Definition:** the contract or service continues for a new period by itself unless someone acts (usually gives notice) before a date.

**Signals:** «تتجدد تلقائيا»، «تجدد لمدد أخرى مماثلة»، «ما لم يخطر … بعدم الرغبة في التجديد».

| | Example | Label |
|---|---|---|
| Positive | «…مدة الايجار سنة واحدة … وتجدد لمدد أخرى مماثلة ما لم يخطر أحد الطرفين الآخر بعدم رغبته فى التجديد…» [`lawhub_18105`] | `auto_renewal`, `notice_period` |
| Positive | «مدة البطاقة: … خمس سنوات، تجدد تلقائيا ما لم تكن لدى البنك موانع من التجديد، وما لم ترد اليه تعليمات كتابية من حامل البطاقة بعدم تجديدها.» [`bdc_open_account`] | `auto_renewal` |
| Negative | «…من مساء يوم / / وينتهي العقد بانتهاء الساعة الأخيرة دون حاجة إلى تنبيه أو…» [`rental_04`] | `none` (fixed end, no renewal) |

### 3.3 `annual_increase` — زيادة سنوية

**Definition:** the rent, price or fee rises by itself every year (a percentage or an amount).

**Signals:** «زيادة سنوية»، «تزاد سنويا بواقع»، «بنسبة … % كل سنة».

| | Example | Label |
|---|---|---|
| Positive | «…ويلتزم المستأجر بدفع 10% زيادة سنوية على القيمة الإيجارية المنصوص عليها بالعقد.» [`lawhub_5932`] | `annual_increase` |
| Positive | «…أجرة شهرية قدرها ……… جنيه … وتزاد سنويًا بواقع %…» [`lawhub_2473`, court notice quoting the lease] | `annual_increase` |
| Negative | «القيمة الإيجارية: – الأجرة المتفق عليها هي مبلغ…………. سنويًا…» [`lawhub_5932`] | `none` (states the rent; no increase) |

### 3.4 `late_fee` — غرامة تأخير

**Definition:** an extra charge or interest that grows with the delay of a payment or a delivery.

**Signals:** «غرامة تأخير»، «رسوم تأخير السداد»، «فوائد تأخير»، «عن كل يوم/شهر تأخير».

| | Example | Label |
|---|---|---|
| Positive | «…ستطبق غرامة تأخير وفوائد وعمولات اخري. تطبق رسوم تأخير السداد وهي 150 جنيه لكل شهر غير مسدد.» [`bank_08`] | `late_fee` |
| Positive | «…يلتزم بدفع غرامة تأخير قدرها …….% عن كل يوم تأخير…» [`elpai_13707`] | `late_fee` |
| Negative | «يتعين على الشركة ان تسدد شهريا الحد الأدنى من المبالغ المستحقة … فى ميعاد الاستحقاق أو قبله…» [`bdc_corporate_card`] | `none` (a due date with no charge; save it as a deadline, not a risk) |

### 3.5 `variable_interest` — فوائد متغيرة

**Definition:** the interest or return rate can change during the contract, usually at the bank's choice.

**Signals:** «يحق للبنك تعديله»، «تغيير سعر العائد المطبق من وقت لآخر»، «عائد متغير».

| | Example | Label |
|---|---|---|
| Positive | «…وبمعدل العائد السنوي على الارصدة المدينة الذي يحق للبنك تعديله في أى وقت بعد إخطار العميل…» [`bdc_credit_cards`] | `variable_interest` |
| Positive | «…بأحقية البنك فى تعديل كافة الرسوم والمصاريف والعمولات وكذا تغيير سعر العائد المطبق من وقت لآخر…» [`bdc_corporate_card`] | `variable_interest` |
| Negative | «…الفائدة إلى اثني عشر في المائة – تستحق سنويًا ويبدأ سريانها اعتبارًا من تاريخ هذا العقد…» [`lawhub_4504`] | `none` (fixed rate) |

### 3.6 `waiver_of_right` — تنازل عن حق

**Definition:** the reader gives up, in advance, a right they would otherwise have: to object, to sue, to claim, to a legal protection, or a right that is lost after a short time.

**Signals:** «يتنازل عن حقه»، «يسقط حق»، «لا يجوز للعميل الرجوع على»، «إخلاء مسئولية البنك».

| | Example | Label |
|---|---|---|
| Positive | «…وفى جميع الأحوال يسقط حق العميل في الإعتراض على أي عمليات تتم من خلال الخدمة بمرور 45 يوم من تاريخ العملية .» [`bdc_qcash`] | `waiver_of_right` |
| Positive | «…يلتزم العميل بإخلاء مسئولية البنك من أي التزام (11) ناشئ عن تنفيذ التعليمات المرسلة بالبريد الإلكتروني … ولا يجوز للعميل الرجوع على…» [`bdc_isign`] | `waiver_of_right` |
| Negative | «…التزام المستأجر باحترام الشروط الواردة فى عقد الايجار والتى تحظر عليه التنازل عن الايجار…» [`lawhub_17667`] | `none` (a ban on assigning the lease, quoted as legal argument; not giving up a right) |

### 3.7 `notice_period` — مدة إخطار

**Definition:** the reader must give notice a set time before something (ending, non-renewal, leaving a job), or lose a right or bear a cost.

**Signals:** «ما لم يخطر … قبل … بشهرين/بستين يوما»، «بإخطار الطرف الآخر كتابة قبل الإنهاء بثلاثة أشهر».

| | Example | Label |
|---|---|---|
| Positive | «…قابلة لتجديد لمدة او أخرى بذات الشروط، ما لم يخطر أحد الطرفين الطرف الآخر قبل انتهاء المدة بشهرين بعدم رغبته في تجديد العقد.» [`employment_02`] | `notice_period`, `auto_renewal` |
| Positive | «…يجوز لأي من الطرفين إنهاء العقد غير محدد المدة بإخطار الطرف الآخر كتابة قبل الإنهاء بثلاثة أشهر…» [`employment_05`] | `notice_period` |
| Negative | «…يير أو تعديل اي طرف من الطرفين للعنوان، فيلتزم بإخطار الطرف الأخر بهذا التعديل…» [`elpai_375`] | `none` (inform of an address change; no period, no lost right) |

### 3.8 `termination_eviction` — فسخ أو إخلاء

**Definition:** the contract ends by itself, or the other party can end it, take back the place or demand eviction, often without a court ruling or notice.

**Signals:** «يعتبر العقد مفسوخا من تلقاء نفسه»، «دون حاجة إلى تنبيه أو إنذار»، «الإخلاء»، «طرده».

| | Example | Label |
|---|---|---|
| Positive | «…وإذا أخل الطرف الأول بالتزاماته يعتبر العقد مفسوخا من تلقاء نفسه بمجرد حصول المخالفة دون حاجة إلى إنذار أو إعذار…» [`elpai_391`] | `termination_eviction` |
| Positive | «…ويلتزم بالإخلاء بمجرد انقضاء المدة الأخيرة التي تجدد لها العقد وإلا كان للطرف الأول استصدار حكم بطرده من قاضى لأمور المستعجلة.» [`lawhub_4457`] | `termination_eviction` |
| Negative | «إخلاء المسئولية : • في حالة توقف الخدمات بسبب توقف الانظمة…» [`bdc_qcash`] | `none` or `waiver_of_right` (a disclaimer; not eviction) |

### 3.9 `guarantor` — كفيل أو ضامن

**Definition:** the reader (or a third person) promises to pay someone else's debt, often jointly («متضامن»), so the creditor can claim from them directly.

**Signals:** «الكفيل المتضامن»، «يتعهد بأن يكون كفيلا»، «ضامن متضامن»، «كفالة».

| | Example | Label |
|---|---|---|
| Positive | «…يتعهد الطرف الاول "الكفيل المتضامن" للطرف الثاني "الدائن" بالوفاء بالالتزام المترتب في ذمة السيد/…… "المدين"…» [`bank_02`] | `guarantor` |
| Positive | «…يقر الطرف الأول انه يتعهد بأن يكون كفيلا للالتزامات التي يرتبها التصرف في ذمة الطرف الثاني…» [`elpai_375`] | `guarantor` |
| Negative | «…في حالة وجود ضامن أو كفيل للعميل بأحد المنتجات … فإن العميل يصرح للبنك ويأذن له بالإفصاح عن بياناته…» [`bdc_open_account`] | `none` (about sharing data with a guarantor; creates no guarantee) |

### 3.10 `jurisdiction` — اختصاص محكمة

**Definition:** the contract chooses which court (or city's courts) will hear disputes, or the address that counts for court papers.

**Signals:** «تختص محاكم ……»، «المحكمة المختصة»، «موطنا مختارا».

| | Example | Label |
|---|---|---|
| Positive | «البند الثامن عشر (المحكمة المختصة) تختص محاكم …… بنظر المنازعات التي تتعلق بهذا العقد ويعتبر عنوان كل من المتعاقدين المبين به موطنا مختارا له…» [`bank_01`] | `jurisdiction` |
| Positive | «…على أن تختص محكمة …… وجزئياتها بنظر أي نزاع ينشأ بين الطرفين بخصوص بنود هذا العقد…» [`elpai_375`] | `jurisdiction` |
| Negative | «…الكائن مقرها بـ ……، بجلستها المنعقدة علناً يوم …… أمام قاضي التنفيذ…» [`elpai_13757`, court notice] | `legal_deadline` (the court of a filed case and its hearing, not a contract choice of court) |

### 3.11 `non_compete` — عدم منافسة

**Definition:** the reader may not work for, own or join a competing business, during or after the contract.

**Signals:** «عدم المنافسة»، «مشروع منافس»، «يحظر على الطرف الثاني العمل للغير».

| | Example | Label |
|---|---|---|
| Positive | «البند السادس (عدم المنافسة) يقر الطرف الثاني بعدم المنافسة … وليس له أن يمارس أو يشارك في أي مشروع منافس للشركة…» [`elpai_8077`] | `non_compete` |
| Positive | «…أو أن يمارس أو يشترك فى اى مشروع منافس للطرف الأول . و إذا حدث ذلك يعتبر هذا العقد مفسوخا من تلقاء نفسه دون حاجة إلى إنذار…» [`employment_03`] | `non_compete`, `termination_eviction` |
| Negative | «…الحفاظ على سرية البيانات الخاصة بالمدعوين وعدم تسريبها لأي جهة منافسة.» [`elpai_13705`] | `none` (confidentiality; does not stop the reader from competing) |

### 3.12 `legal_deadline` — ميعاد قانوني (طعن أو جلسة)

**Definition:** a date or period set by a court or by law for the reader: a hearing, or a time limit to object, appeal or respond. Missing it can lose the case or the right.

**Signals:** «ليسمع الحكم»، «بجلستها المنعقدة يوم»، «الاعتراض … خلال ثلاثين يوما من تاريخ الإعلان»، «ميعاد الطعن».

| | Example | Label |
|---|---|---|
| Positive | «…الساعة التاسعة وما بعدها من صباح يوم …… الموافق …/…/…… وذلك ليسمع الحكم بصحة ونفاذ العقد…» [`court_08`] | `legal_deadline` |
| Positive | «…وللزوجة الاعتراض على هذا ” الإنذار ” أمام المحكمة الابتدائية خلال ثلاثين يوما من تاريخ هذا الإعلان…» [`lawhub_5627`] | `legal_deadline` |
| Negative | «…ان يسدد ويوفر في حساباته شهريا قيمة المطالبة أو الحد الأدنى من المبلغ … في ميعاد استحقاقه أو قبله…» [`bdc_credit_cards`] | `none` (a contract payment date, not a court or legal time limit) |

---

## 4. Edge cases

| Case | Rule |
|---|---|
| Fixed sum for breach **and** per-day charge in one clause | `penalty_clause` + `late_fee` |
| Renewal unless notice before a date | `auto_renewal` + `notice_period` |
| «يسقط حق العميل في الاعتراض … بمرور 45 يوم» | `waiver_of_right` only; it is a contract time limit, not a court one |
| Late payment makes all remaining installments due at once («تحل باقي الأقساط فورا») | `termination_eviction` (acceleration ends the payment plan); add `late_fee` only if a charge is named |
| A demand letter: "pay within 15 days or we take legal action" | `none` for the threat; save the date as a deadline. Use `legal_deadline` only for court or law periods |
| Repeated identical clauses (near-duplicate templates) | Label each the same way; `P3-09` keeps duplicates in the same split |
| Clause in English (bank terms) | Same codes and rules |
| OCR noise makes the meaning unclear | Label what you can read; set `uncertain = 1`; note "OCR" |
| A heading merged with a different clause by the splitter | Label the body; note "split error" for `P3-02` |

---

## 5. Severity

Model B predicts only the codes. Severity comes from each category's default (stored in `RiskCategory.defaultSeverity`, migration `003`), Gemini may adjust it with a reason, and reviewers correct it. Gold-set labelers (`P3-08`) also record severity so explanations can be checked.

| Code | Default | Raise to `high` when | Lower to `info` when |
|---|---|---|---|
| `penalty_clause` | high | — | The amount is tiny or symbolic |
| `auto_renewal` | medium | Renewal also renews a guarantee or a long period | Either side can leave at any time |
| `annual_increase` | medium | ≥ 10% a year, or compounding | Capped by law and small |
| `late_fee` | medium | Per-day charge with no cap | Small one-time fee |
| `variable_interest` | medium | The bank alone may change it at any time | Tied to a published rate with a cap |
| `waiver_of_right` | high | — | Only an administrative detail |
| `notice_period` | medium | Missing it renews a long contract or loses money | Short and only informative |
| `termination_eviction` | high | — | Ends only by mutual agreement |
| `guarantor` | high | — | — |
| `jurisdiction` | info | The chosen court is in another governorate | — |
| `non_compete` | medium | After the contract ends, wide area or long time | During working hours only |
| `legal_deadline` | high | — | — |

UI: `high` red «خطير», `medium` orange «انتبه», `info` blue «للعلم», always with icon and word; `uncertain` grey «غير مؤكد».

---

## 6. `labels.csv` format and agreement check

One row per clause (`P3-06`), shared in Google Sheets, exported to `ml/data/labels.csv`.

| Column | Content |
|---|---|
| `clause_id` | `<doc_id>#c<n>` from `clauses.jsonl` |
| `doc_id` | `manifest.csv` id |
| `text` | Clause text (read-only) |
| `prelabel` | Gemini pre-labels, `|`-separated codes or `none` (empty for the gold set) |
| `labels` | Final human labels, `|`-separated codes or `none` |
| `uncertain` | `1` if the labeler is not sure, else `0` |
| `severity` | Gold set only: `high`, `medium`, `info` or `none` |
| `labeler` | Member initials |
| `notes` | Free text (doubt, split error, OCR, binds party 1) |

**Agreement:** 200 clauses are labeled by two members without seeing each other's labels. For each code we compute Cohen's kappa on present/absent; target ≥ 0.70. Codes under the target get a team discussion, a rule added to section 4, and a second pass.

**Gold set (`P3-08`):** the 43 original documents and the phone photos are labeled by hand **without** Gemini pre-labels, by two members, disagreements settled by a third.
