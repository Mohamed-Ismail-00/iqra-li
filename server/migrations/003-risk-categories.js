// The 12 risk categories (PLAN.en.md 5.6). Default severities follow docs/labeling-guide.md.
const CATEGORIES = [
  {
    key: "penalty_clause",
    nameAr: "شرط جزائي",
    nameEn: "Penalty clause",
    descriptionAr: "مبلغ ثابت تدفعه لو خالفت التزام في العقد.",
    descriptionEn: "A fixed amount you pay if you break an obligation in the contract.",
    defaultSeverity: "high",
  },
  {
    key: "auto_renewal",
    nameAr: "تجديد تلقائي",
    nameEn: "Automatic renewal",
    descriptionAr: "العقد بيتجدد لوحده لو ما بلّغتش إنك مش عايز تجدد.",
    descriptionEn: "The contract renews by itself unless you say you do not want to renew.",
    defaultSeverity: "medium",
  },
  {
    key: "annual_increase",
    nameAr: "زيادة سنوية",
    nameEn: "Annual increase",
    descriptionAr: "المبلغ اللي بتدفعه بيزيد بنسبة أو قيمة ثابتة كل سنة.",
    descriptionEn: "The amount you pay goes up by a fixed rate or amount every year.",
    defaultSeverity: "medium",
  },
  {
    key: "late_fee",
    nameAr: "غرامة تأخير",
    nameEn: "Late fee",
    descriptionAr: "مبلغ إضافي لو اتأخرت في الدفع أو في تنفيذ التزام.",
    descriptionEn: "An extra amount if you pay or perform an obligation late.",
    defaultSeverity: "medium",
  },
  {
    key: "variable_interest",
    nameAr: "فوائد متغيرة",
    nameEn: "Variable interest",
    descriptionAr: "نسبة الفايدة ممكن تتغير، فالقسط ممكن يزيد.",
    descriptionEn: "The interest rate can change, so your payment can go up.",
    defaultSeverity: "medium",
  },
  {
    key: "waiver_of_right",
    nameAr: "تنازل عن حق",
    nameEn: "Waiver of a right",
    descriptionAr: "بند بيخليك تتنازل عن حق قانوني ليك، زي حق الاعتراض أو التعويض.",
    descriptionEn: "A clause that makes you give up a legal right, such as objecting or claiming damages.",
    defaultSeverity: "high",
  },
  {
    key: "notice_period",
    nameAr: "مدة إخطار",
    nameEn: "Notice period",
    descriptionAr: "لازم تبلّغ الطرف التاني قبل ميعاد معيّن، وإلا تتحمل نتيجة.",
    descriptionEn: "You must tell the other party before a set time, or bear a consequence.",
    defaultSeverity: "medium",
  },
  {
    key: "termination_eviction",
    nameAr: "فسخ أو إخلاء",
    nameEn: "Termination or eviction",
    descriptionAr: "حالات يقدر فيها الطرف التاني ينهي العقد أو يطلب منك تسيب المكان.",
    descriptionEn: "Cases where the other party can end the contract or ask you to leave.",
    defaultSeverity: "high",
  },
  {
    key: "guarantor",
    nameAr: "كفيل أو ضامن",
    nameEn: "Guarantor",
    descriptionAr: "شخص بيضمن الالتزام، وممكن يتطالب بالدفع مكانك.",
    descriptionEn: "A person who guarantees the obligation and can be asked to pay in your place.",
    defaultSeverity: "high",
  },
  {
    key: "jurisdiction",
    nameAr: "اختصاص محكمة",
    nameEn: "Court jurisdiction",
    descriptionAr: "المحكمة اللي هتنظر أي نزاع بخصوص العقد.",
    descriptionEn: "The court that will hear any dispute about the contract.",
    defaultSeverity: "info",
  },
  {
    key: "non_compete",
    nameAr: "عدم منافسة",
    nameEn: "Non-compete",
    descriptionAr: "منعك من شغل مشابه أو منافس لمدة أو في مكان معيّن.",
    descriptionEn: "Stops you from similar or competing work for a time or in a place.",
    defaultSeverity: "medium",
  },
  {
    key: "legal_deadline",
    nameAr: "ميعاد قانوني",
    nameEn: "Legal deadline",
    descriptionAr: "ميعاد طعن أو جلسة أو إجراء، لو فات ممكن تخسر حقك.",
    descriptionEn: "An appeal, hearing or filing date; missing it can lose you the right.",
    defaultSeverity: "high",
  },
];

module.exports = {
  async up(db) {
    const now = new Date();
    for (const category of CATEGORIES) {
      await db
        .collection("riskcategories")
        .updateOne(
          { key: category.key },
          { $setOnInsert: { ...category, isActive: true, createdAt: now, updatedAt: now } },
          { upsert: true },
        );
    }
  },

  async down(db) {
    await db
      .collection("riskcategories")
      .deleteMany({ key: { $in: CATEGORIES.map((category) => category.key) } });
  },
};
