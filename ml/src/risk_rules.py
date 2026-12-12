"""Keyword rules for the 12 risks: the signals in docs/labeling-guide.md section 3.

Used as the keyword baseline (compare_methods.py) and to break ties between two labelers (build_labels.py).
"""

import re

# Keyword rules: the signals listed for each risk in docs/labeling-guide.md section 3.
RULES = {
    "penalty_clause": r"شرط جزائي|تعويض(?:ا)? اتفاقي|لا يخضع .{0,20}لتقدير القضاء",
    "auto_renewal": r"يتجدد|تتجدد|تجدد (?:تلقائي|لمدد)|يجدد تلقائي",
    "annual_increase": r"زيادة سنوية|تزاد سنوي|يزاد سنوي|سنويا بنسبة|بنسبة .{0,15}% (?:كل|سنوي)",
    "late_fee": r"غرامة تأخير|عن كل يوم تأخير|عوائد التأخير|فوائد تأخير",
    "variable_interest": r"سعر العائد|عائد متغير|فائدة متغيرة|سعر الفائدة .{0,30}(?:تعديل|تغيير)|يحق للبنك تعديل",
    "waiver_of_right": r"يتنازل|تنازل(?:ا)? عن|يسقط حق|لا يحق له الاعتراض|يقر بعدم",
    "notice_period": r"(?:إخطار|اخطار|إنذار|انذار).{0,40}(?:قبل|بمدة|خلال)",
    "termination_eviction": r"يفسخ|مفسوخ|فسخ العقد|الإخلاء|الاخلاء|إخلاء|اخلاء",
    "guarantor": r"كفيل|ضامن|متضامن|بالتضامن|الكفالة",
    "jurisdiction": r"تختص محكمة|تختص محاكم|المحكمة المختصة|محاكم .{0,20}المختصة",
    "non_compete": r"منافس(?:ة|ا) .{0,40}(?:لا يجوز|يمتنع|عدم)|عدم المنافسة|لا يجوز .{0,40}منافس",
    "legal_deadline": r"جلسة|ميعاد .{0,20}(?:الطعن|الاستئناف|المعارضة)|خلال .{0,15}(?:يوما|يوم) من تاريخ",
}


def keyword_labels(text):
    return [code for code, pattern in RULES.items() if re.search(pattern, text)]
