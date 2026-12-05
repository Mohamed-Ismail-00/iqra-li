// The six document types (PLAN.en.md 5.6). Names follow docs/copy-guide.md section 5.4.
const TYPES = [
  { key: "rental", nameAr: "إيجار", nameEn: "Rental" },
  { key: "employment", nameAr: "شغل", nameEn: "Employment" },
  { key: "ownership", nameAr: "بيع وتمليك", nameEn: "Sale and ownership" },
  { key: "court", nameAr: "محاكم", nameEn: "Court" },
  { key: "bank", nameAr: "بنوك", nameEn: "Bank" },
  { key: "other", nameAr: "ورق تاني", nameEn: "Other" },
];

module.exports = {
  async up(db) {
    const now = new Date();
    for (const type of TYPES) {
      // Insert only when missing, so an admin's later edits are kept.
      await db
        .collection("documenttypes")
        .updateOne(
          { key: type.key },
          { $setOnInsert: { ...type, promptHints: "", isActive: true, createdAt: now, updatedAt: now } },
          { upsert: true },
        );
    }
  },

  async down(db) {
    await db.collection("documenttypes").deleteMany({ key: { $in: TYPES.map((type) => type.key) } });
  },
};
