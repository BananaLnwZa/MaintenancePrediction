const db = require("../config/db");

// =============================
// GET /report/failure-history
// จำนวน failure แยกตาม type และประเภทเครื่องจักร
// =============================
exports.getFailureHistory = async (req, res, next) => {
  try {
    const sql = `
      SELECT
        Type AS machineType,
        SUM(TWF) AS TWF,
        SUM(HDF) AS HDF,
        SUM(PWF) AS PWF,
        SUM(OSF) AS OSF,
        SUM(RNF) AS RNF,
        SUM(TWF + HDF + PWF + OSF + RNF) AS total
      FROM cleaned_maintenance
      GROUP BY Type
      ORDER BY Type
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// =============================
// GET /report/confusion-matrix
// คำนวณ TP, TN, FP, FN จากข้อมูลจริงใน DB
// TP = model failure predicted AND actual failure
// TN = model no failure predicted AND actual no failure
// FP = model failure predicted BUT actual no failure
// FN = model no failure predicted BUT actual failure
// สำหรับ binary: Machine_failure = target, Tool_wear_min > 200 = positive prediction
// =============================
exports.getConfusionMatrix = async (req, res, next) => {
  try {
    const sql = `
      SELECT
        SUM(CASE WHEN Machine_failure = 1 AND Tool_wear_min > 200 THEN 1 ELSE 0 END) AS tp,
        SUM(CASE WHEN Machine_failure = 0 AND Tool_wear_min <= 200 THEN 1 ELSE 0 END) AS tn,
        SUM(CASE WHEN Machine_failure = 0 AND Tool_wear_min > 200 THEN 1 ELSE 0 END) AS fp,
        SUM(CASE WHEN Machine_failure = 1 AND Tool_wear_min <= 200 THEN 1 ELSE 0 END) AS fn,
        COUNT(*) AS total
      FROM cleaned_maintenance
    `;
    const [rows] = await db.query(sql);
    const { tp, tn, fp, fn, total } = rows[0];

    const tpNum = Number(tp) || 0;
    const tnNum = Number(tn) || 0;
    const fpNum = Number(fp) || 0;
    const fnNum = Number(fn) || 0;
    const totalNum = Number(total) || 0;

    const accuracy = totalNum > 0 ? +(((tpNum + tnNum) / totalNum) * 100).toFixed(2) : 0;
    const precision = (tpNum + fpNum) > 0 ? +((tpNum / (tpNum + fpNum)) * 100).toFixed(2) : 0;
    const recall = (tpNum + fnNum) > 0 ? +((tpNum / (tpNum + fnNum)) * 100).toFixed(2) : 0;
    const f1 = (precision + recall) > 0
      ? +((2 * precision * recall) / (precision + recall)).toFixed(2)
      : 0;

    res.json({ tp: tpNum, tn: tnNum, fp: fpNum, fn: fnNum, total: totalNum, accuracy, precision, recall, f1 });
  } catch (err) {
    next(err);
  }
};
