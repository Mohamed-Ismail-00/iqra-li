# Copy guide — «اقرأ لي»

Milestone M1, task `P1-09`. Every interface string lives in `client/src/i18n/ar.json` and `en.json` (`P5-11`) and follows this file. Visual rules: `docs/design.md`.

## Contents

1. Voice
2. Arabic rules
3. English rules
4. Buttons and links
5. Fixed glossary
6. Analysis progress
7. Error messages (by code)
8. Empty states
9. Notifications
10. Fixed sentences (consent, limits, privacy)

---

## 1. Voice

**Who is talking:** a calm, respectful person who reads contracts every day and explains them to a neighbor. Not a lawyer showing off, not a chatbot being cheerful.

| Do | Don't |
|---|---|
| Say what the clause does to you, with numbers from your paper | Repeat the legal wording in other words |
| Short sentences, one idea each | Long sentences with several «و» |
| Tell the person what they can do next | Leave them with only a warning |
| State the limit plainly: «ده فهم مبدئي، مش استشارة قانونية» | Promise certainty («متقلقش خالص») |
| Stay neutral about the other party | Blame or accuse («المالك بيضحك عليك») |
| Use «انت» respectfully, no gendered address where avoidable | Use slang, jokes, or exclamation marks |

---

## 2. Arabic rules

**Register:** professional Egyptian Arabic. Everyday Egyptian verbs and structure, correct legal terms.

| Use | Avoid | Why |
|---|---|---|
| «ارفع ورقتك» | «قم برفع المستند» | Formal MSA sounds like a government form |
| «لو اتأخرت في الإيجار أسبوعين، هتدفع 500 جنيه» | «في حالة التأخر يستحق تعويض» | Concrete and personal |
| «شرط جزائي»، «فسخ»، «كفيل متضامن» | «غرامة كبيرة»، «يلغوا العقد»، «حد بيضمنك» | Legal terms stay correct; explain them beside, don't replace them |
| «مش لاقي إجابة في ورقتك» | «عذرًا، لم أتمكن من العثور» | Plain, no apology |
| «اتأكد إن…» | «يرجى التأكد من…» | Direct |

- **Heavy slang is out:** no «يا باشا»، «يا معلم»، «خلي بالك يا برنس».
- **Spelling:** «إيه» not «ايه» in headings and labels; hamza on alef where standard («إخطار»، «أجرة»); «هتدفع» not «ح تدفع».
- **Digits:** Western digits (1, 2, 3) in interface text; original clause text keeps its own digits.
- **Punctuation:** Arabic comma «،» and question mark «؟». No exclamation marks.
- **Quotes from the document:** inside «» and never edited, even if the original has typos.
- **Gender:** prefer forms that work for everyone («ارفع ورقتك» is fine; avoid «عزيزي العميل»).

---

## 3. English rules

- Plain, short, sentence case for everything (titles, buttons, labels).
- Second person, active voice: "You pay 500 EGP if you are two weeks late."
- Legal terms stay correct with a short gloss: "Penalty clause: a fixed amount you pay if you break the contract."
- No "please", no "oops", no exclamation marks.
- Amounts: "500 EGP"; dates: "31 Jan 2027".

---

## 4. Buttons and links

Every button and link names its action, so it makes sense out of context (WCAG 2.4.4). The same action keeps the same name everywhere, and its confirmation uses the same verb.

| Action | Arabic | English | Confirmation |
|---|---|---|---|
| Start an upload | ارفع ورقتك | Upload your paper | — |
| Take photos | صوّر الورقة | Photograph the paper | — |
| Choose files | اختار ملف | Choose a file | — |
| Start the analysis | ابدأ التحليل | Start the analysis | «بدأنا نقرا ورقتك» / "We started reading your paper" |
| Open a document | افتح الورقة | Open the paper | — |
| Retry | حاول تاني | Try again | — |
| Listen | اسمع الشرح | Listen to the explanation | — |
| Ask | اسأل عن ورقتك | Ask about your paper | — |
| Add to calendar | أضف لتقويمي | Add to my calendar | «نزل ملف الميعاد» / "Calendar file downloaded" |
| Confirm a deadline date | أكّد الميعاد | Confirm the date | «اتأكد الميعاد» / "Date confirmed" |
| Share | شارك الورقة | Share the paper | «اتشاركت مع …» / "Shared with …" |
| Stop sharing | وقّف المشاركة | Stop sharing | «اتوقفت المشاركة» / "Sharing stopped" |
| Request review | اطلب مراجعة قانونية | Request a legal review | «اتبعت طلب المراجعة» / "Review requested" |
| Claim (reviewer) | استلم الطلب | Take this request | «استلمت الطلب» / "Request taken" |
| Finish review | خلّص المراجعة | Finish the review | «خلصت المراجعة» / "Review finished" |
| Send message | ابعت | Send | — |
| Save | احفظ التعديلات | Save changes | «اتحفظت التعديلات» / "Changes saved" |
| Delete document | امسح الورقة | Delete the paper | «اتمسحت الورقة» / "Paper deleted" |
| Delete account | امسح حسابي | Delete my account | — |
| Log in / out | ادخل / اخرج | Log in / Log out | — |
| Create account | اعمل حساب | Create an account | — |
| Show on page | ورّيني في الورقة | Show me on the page | — |

**Never:** «دوس هنا» or «اضغط هنا» alone, "Click here", "Submit", "OK" as the only label on a decision, or a "→" glued to link text.

**Destructive confirmations** name the thing and the result: «تمسح "عقد إيجار الشقة"؟ هتتمسح معاها مواعيدها ومراجعاتها، ومش هتقدر ترجّعها.» with buttons «امسح الورقة» and «سيبها».

---

## 5. Fixed glossary

One word per idea in each language. Code values are in `PLAN.en.md` 5.

### 5.1 Product words

| Idea | Arabic | English |
|---|---|---|
| Document | الورقة (plural: الورق، in lists «مستنداتي») | Paper (lists: "My papers") |
| Clause | البند | Clause |
| Analysis | التحليل | Analysis |
| Summary | الخلاصة | Summary |
| Obligations | المطلوب منك | What you need to do |
| Deadline | ميعاد (plural: مواعيد) | Deadline |
| «يعني إيه» block | يعني إيه | What it means |
| «ليه خطير» block | ليه ده مهم | Why it matters |
| «تعمل إيه» block | تعمل إيه | What you can do |
| Original text | النص في الورقة | Text in the paper |
| Share (read-only) | مشاركة للقراءة بس | Read-only share |
| Shared with me | مشارَك معايا | Shared with me |
| Review request | طلب مراجعة | Review request |
| Retention | مدة الحفظ | Keep for |

### 5.2 Severities

| Code | Arabic | English |
|---|---|---|
| `high` | خطير | Serious |
| `medium` | انتبه | Watch out |
| `info` | للعلم | For your info |
| uncertain | غير مؤكد | Not sure |

### 5.3 Risk categories (`PLAN.en.md` 5.6)

| Code | Arabic | English |
|---|---|---|
| `penalty_clause` | شرط جزائي | Penalty clause |
| `auto_renewal` | تجديد تلقائي | Automatic renewal |
| `annual_increase` | زيادة سنوية | Annual increase |
| `late_fee` | غرامة تأخير | Late fee |
| `variable_interest` | فوائد متغيرة | Variable interest |
| `waiver_of_right` | تنازل عن حق | Waiver of a right |
| `notice_period` | مدة إخطار | Notice period |
| `termination_eviction` | فسخ أو إخلاء | Termination or eviction |
| `guarantor` | كفيل أو ضامن | Guarantor |
| `jurisdiction` | اختصاص محكمة | Court jurisdiction |
| `non_compete` | عدم منافسة | Non-compete |
| `legal_deadline` | ميعاد قانوني | Legal deadline |

### 5.4 Document types, statuses, roles

| Code | Arabic | English |
|---|---|---|
| `rental` | إيجار | Rental |
| `employment` | شغل | Employment |
| `ownership` | بيع وتمليك | Sale and ownership |
| `court` | محاكم | Court |
| `bank` | بنوك | Bank |
| `other` | ورق تاني | Other |
| `queued` | مستنية | Waiting |
| `processing` | بنقراها | Reading |
| `done` | جاهزة | Ready |
| `failed` | ما كملتش | Didn't finish |
| review `open` | مستني مراجع | Waiting for a reviewer |
| review `claimed` | مع المراجع | With a reviewer |
| review `done` | اتراجعت | Reviewed |
| `user` | مستخدم | User |
| `reviewer` | مراجع قانوني | Legal reviewer |
| `admin` | مدير | Admin |

---

## 6. Analysis progress

Shown above the progress bar, in the `aria-live` region. `{page}` and `{total}` come from the `analysis:progress` event.

| Stage | Arabic | English |
|---|---|---|
| `queued` (status) | ورقتك في الطابور، هنبدأ حالًا | Your paper is next in line |
| `ocr` | بقرا صفحة {page} من {total} | Reading page {page} of {total} |
| `classify` | بشوف نوع الورقة | Finding the paper type |
| `split` | بقسّم الورقة لبنود | Splitting the paper into clauses |
| `score` | بدوّر على البنود اللي محتاجة تاخد بالك منها | Looking for clauses that need attention |
| `explain` | بكتب الشرح | Writing the explanation |
| `verify` | براجع الشرح على نص الورقة | Checking the explanation against the paper |
| `save` | خلصت | Done |

---

## 7. Error messages (by code)

Rule: what happened, then what to do. No apology, no blame. Codes from `docs/srs.md` section 6; keys `errors.<CODE>`.

| Code | Arabic | English |
|---|---|---|
| `VALIDATION` | في بيانات ناقصة أو مش مظبوطة. صلّح الحقول اللي متعلّم عليها. | Some fields are missing or wrong. Fix the marked fields. |
| `INVALID_ID` | الرابط ده مش سليم. ارجع لمستنداتك وافتح الورقة من هناك. | This link is not valid. Go back to your papers and open it from there. |
| `CONSENT_REQUIRED` | لازم توافق على إرسال النص بعد إخفاء الأرقام الشخصية علشان نقدر نحلل الورقة. | To analyze the paper, agree to sending the text after personal numbers are hidden. |
| `BAD_FILE` | الملف ده مش صورة ولا PDF. ارفع صورة JPG أو PNG أو ملف PDF. | This file is not an image or a PDF. Upload a JPG, PNG or PDF. |
| `SHARE_SELF` | مش محتاج تشارك الورقة مع نفسك، هي عندك في مستنداتك. | You don't need to share with yourself; the paper is already in your list. |
| `UNAUTHENTICATED` | الجلسة خلصت. ادخل تاني وكمّل من مكانك. | Your session ended. Log in again to continue. |
| `INVALID_CREDENTIALS` | الإيميل أو كلمة السر مش مظبوطين. | The email or password is not correct. |
| `ACCOUNT_DISABLED` | الحساب ده متوقف. تواصل مع إدارة المنصة. | This account is disabled. Contact the platform admin. |
| `FORBIDDEN` | الصفحة دي مش متاحة لحسابك. | This page is not available to your account. |
| `NOT_FOUND` | مش لاقيين الحاجة دي. ممكن تكون اتمسحت. | We can't find this. It may have been deleted. |
| `USER_NOT_FOUND` | مفيش حساب بالإيميل ده. اطلب من الشخص يعمل حساب الأول. | No account uses this email. Ask them to create an account first. |
| `EMAIL_TAKEN` | الإيميل ده عليه حساب بالفعل. ادخل بيه، أو استخدم إيميل تاني. | This email already has an account. Log in, or use another email. |
| `DUPLICATE` | الحاجة دي موجودة بالفعل. | This already exists. |
| `ANALYSIS_RUNNING` | في ورقة تانية بنحللها لك دلوقتي. استنى لما تخلص وبعدين ارفع اللي بعدها. | Another paper of yours is being analyzed. Wait until it finishes, then upload the next one. |
| `REVIEW_EXISTS` | الورقة دي عليها طلب مراجعة مفتوح بالفعل. | This paper already has an open review request. |
| `INVALID_STATE` | مينفعش تعمل ده دلوقتي. حدّث الصفحة وشوف حالة الورقة. | This can't be done right now. Refresh to see the current status. |
| `IN_USE` | ده مستخدم في ورق موجود، فمينفعش يتمسح. تقدر توقفه بدل كده. | This is used by existing papers, so it can't be deleted. Turn it off instead. |
| `LAST_ADMIN` | ده آخر حساب مدير شغال، فمينفعش يتوقف أو يتمسح. | This is the last active admin account, so it can't be disabled or deleted. |
| `TOO_LARGE` | الملف كبير أو الصفحات أكتر من 5. الحد 8 ميجا للصورة و10 ميجا للـ PDF. | The file is too large or has more than 5 pages. Limits: 8 MB per image, 10 MB per PDF. |
| `RATE_LIMIT` | محاولات كتير في وقت قصير. استنى شوية وجرّب تاني. | Too many tries in a short time. Wait a little and try again. |
| `SERVER_ERROR` | حصلت مشكلة عندنا. جرّب تاني بعد شوية. | Something went wrong on our side. Try again in a moment. |
| `NETWORK` (client only) | مفيش اتصال بالإنترنت. اتأكد من الشبكة وحاول تاني. | No internet connection. Check your network and try again. |
| unknown code | حصلت مشكلة. جرّب تاني بعد شوية. | Something went wrong. Try again in a moment. |

**Analysis failure codes** (`analysis:failed`):

| Code | Arabic | English |
|---|---|---|
| `OCR_FAILED` | ما قدرناش نقرا الصفحات. صوّرها تاني في نور كويس ومن غير ميل. | We couldn't read the pages. Photograph them again in good light, straight on. |
| `AI_FAILED` | ما قدرناش نكمّل الشرح. حاول تاني بعد شوية. | We couldn't finish the explanation. Try again in a moment. |
| `TIMEOUT` | التحليل خد وقت أكتر من اللازم. حاول تاني، أو ارفع صفحات أقل. | The analysis took too long. Try again, or upload fewer pages. |
| `FILE_MISSING` | الملف مش موجود. ارفع الورقة من الأول. | The file is missing. Upload the paper again. |

**Field messages:** say the rule, not the failure: «كلمة السر 8 حروف على الأقل، فيها حرف ورقم» / "At least 8 characters, with a letter and a digit".

---

## 8. Empty states

One sentence, one action.

| Screen | Arabic | English | Action |
|---|---|---|---|
| مستنداتي | لسه ما رفعتش ورق. ارفع أول ورقة وهنقولك فيها إيه. | No papers yet. Upload your first one and we'll explain it. | ارفع ورقتك |
| Filters with no result | مفيش ورق بالفلاتر دي. | No papers match these filters. | امسح الفلاتر / Clear filters |
| مواعيدي | مفيش مواعيد جاية. المواعيد بتتحفظ لوحدها لما نحلل ورقة. | No upcoming deadlines. They are saved automatically when we analyze a paper. | ارفع ورقتك |
| مشارَك معايا | محدش شاركك ورق لحد دلوقتي. | No one has shared a paper with you yet. | — |
| Notifications | مفيش إشعارات جديدة. | No new notifications. | — |
| Reviewer queue | مفيش طلبات مراجعة في تخصصاتك دلوقتي. | No review requests in your specialties right now. | — |
| Question with no answer | مش لاقي إجابة في ورقتك. جرّب تسأل بطريقة تانية، أو اطلب مراجعة قانونية. | Your paper doesn't answer this. Try asking differently, or request a legal review. | اطلب مراجعة قانونية |
| Document with no risky clause | ما لقيناش بنود محتاجة تاخد بالك منها. ده مش معناه إن الورقة مضمونة. | We found no clauses that need attention. That doesn't guarantee the paper is safe. | اطلب مراجعة قانونية |

---

## 9. Notifications

Keys `notifications.<type>`; parameters from `Notification.params`.

| Type | Arabic | English |
|---|---|---|
| `analysis_done` | ورقة «{title}» جاهزة. | "{title}" is ready. |
| `analysis_failed` | ورقة «{title}» ما كملتش. افتحها وحاول تاني. | "{title}" didn't finish. Open it and try again. |
| `deadline_reminder` | فاضل {days} يوم على «{title}». | {days} days left until "{title}". |
| `document_shared` | {name} شاركك ورقة «{title}» للقراءة. | {name} shared "{title}" with you (read-only). |
| `review_claimed` | مراجع قانوني استلم طلب مراجعة «{title}». | A legal reviewer took your review of "{title}". |
| `review_message` | رسالة جديدة في مراجعة «{title}». | New message in the review of "{title}". |
| `review_done` | خلصت مراجعة «{title}»، واتعدّل {count} بند. | The review of "{title}" is finished; {count} clauses were corrected. |

For `days = 1`: «فاضل يوم واحد على «{title}»» / "1 day left until "{title}"" (separate key `deadline_reminder_one`).

**Reminder email subject:** «ميعاد «{title}» بعد {days} يوم» / "Deadline "{title}" in {days} days". Body: the deadline, its document, and a link «افتح الميعاد».

---

## 10. Fixed sentences (consent, limits, privacy)

These are written once and reused exactly.

| Key | Arabic | English |
|---|---|---|
| `legal.limit` | «اقرأ لي» أداة فهم مبدئي، مش استشارة قانونية ملزمة. | Iqra Li is a first-reading aid, not binding legal advice. |
| `upload.consent` | أوافق إن النص، بعد إخفاء الأرقام الشخصية، يتبعت لخدمة Google علشان يتشرح، وإن الصفحة اللي صورتها مش واضحة تتبعت صورتها كاملة علشان تتقري. | I agree that the text, after personal numbers are hidden, is sent to Google to be explained, and that a page photo that is hard to read is sent as a full image to be read. |
| `upload.consentHelp` | بنخفي الرقم القومي وأرقام التليفونات والحسابات والإيميلات قبل ما أي نص يخرج من عندنا. الصورة اللي بتتبعت علشان تتقري بتفضل زي ما هي، فصوّر الورقة في نور كويس علشان تتقري عندنا. | We hide national IDs, phone numbers, account numbers and emails before any text leaves our server. A page image sent to be read stays as it is, so take the photo in good light and we can read it ourselves. |
| `upload.fakeOnly` (demo build only) | ده عرض تجريبي. ارفع نماذج فاضية أو ببيانات وهمية بس. | This is a demo. Upload blank templates or fake data only. |
| `document.retention` | الورقة هتتمسح لوحدها يوم {date}. | This paper will be deleted automatically on {date}. |
| `document.uncertainWhy` | الشرح والنموذج مختلفين على البند ده، أو النص مش واضح. راجعه بنفسك أو اطلب مراجعة. | The explanation and the model disagree on this clause, or the text is unclear. Check it yourself or request a review. |
| `document.geminiPage` | الصفحة دي اتقرت بطريقة تانية، فمفيش تعليم عليها. البنود ظاهرة في الكروت. | This page was read another way, so it has no marks. Its clauses are in the cards. |
| `privacy.admin` | إدارة المنصة مش بتشوف محتوى ورقك، بتشوف أرقام إجمالية بس. | The platform admin never sees your papers' content, only total numbers. |
| `speech.noVoice` | المتصفح ده مفيهوش صوت عربي. جرّب Chrome أو Edge، أو كبّر الخط من الإعدادات. | This browser has no voice for this language. Try Chrome or Edge, or enlarge the text in settings. |
