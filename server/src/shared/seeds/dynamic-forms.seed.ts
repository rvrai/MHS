import { DynamicFormTemplate } from '../models/dynamic-form-template.model';

/**
 * Lab + Clinical dynamic form seeds — real reference ranges, formulas,
 * dependencies and interpretation notes. Seeded idempotently by name.
 */

interface FieldDef {
  order: number;
  key: string;
  label: string;
  fieldType: 'number' | 'formula' | 'dropdown' | 'text' | 'date' | 'checkbox' | 'radio' | 'textarea';
  dataType: 'number' | 'string' | 'boolean' | 'date';
  unit?: string;
  rangeSets?: any[];
  formulaExpression?: string;
  showWhen?: { fieldKey: string; operator: string; value?: any };
  alwaysShowNote?: string;
  aboveRangeNote?: string;
  belowRangeNote?: string;
  inRangeNote?: string;
  criticalHighNote?: string;
  criticalLowNote?: string;
  referenceNotes?: { status: string; text: string; severity: 'info' | 'warning' | 'critical' }[];
  options?: { label: string; value: any }[];
}

const range = (normalMin: number, normalMax: number, opts: any = {}) => ({
  normalMin, normalMax,
  criticalMin: opts.criticalMin, criticalMax: opts.criticalMax,
  gender: opts.gender || 'all', minAge: opts.minAge, maxAge: opts.maxAge,
});

interface FormSeed {
  name: string;
  type: 'lab' | 'clinical';
  category: string;
  headerType: 'lab_report' | 'clinical_report';
  fields: FieldDef[];
}

export const LAB_FORM_SEEDS: FormSeed[] = [
  // ============ COMPLETE BLOOD COUNT ============
  {
    name: 'Complete Blood Count (CBC)',
    type: 'lab', category: 'hematology', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'hgb', label: 'Hemoglobin (HGB)', fieldType: 'number', dataType: 'number', unit: 'g/dL', rangeSets: [
        range(13.5, 17.5, { gender: 'male', criticalMin: 7, criticalMax: 20 }),
        range(12.0, 15.5, { gender: 'female', criticalMin: 7, criticalMax: 20 }),
      ], aboveRangeNote: 'Polycythemia — dehydration, COPD or myeloproliferative disorder.', belowRangeNote: 'Anemia — classify by MCV/MCH and reticulocyte count.', inRangeNote: 'Hemoglobin normal.' },
      { order: 2, key: 'rbc', label: 'Red Blood Cells (RBC)', fieldType: 'number', dataType: 'number', unit: '10⁶/µL', rangeSets: [
        range(4.5, 5.9, { gender: 'male' }), range(4.1, 5.1, { gender: 'female' }),
      ], aboveRangeNote: 'Erythrocytosis.', belowRangeNote: 'Reduced RBC mass — correlate with Hb/Hct.' },
      { order: 3, key: 'hct', label: 'Hematocrit (HCT)', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [
        range(41, 50, { gender: 'male' }), range(36, 44, { gender: 'female' }),
      ] },
      { order: 4, key: 'wbc', label: 'White Blood Cells (WBC)', fieldType: 'number', dataType: 'number', unit: '10³/µL', rangeSets: [range(4.0, 11.0, { criticalMin: 1.0, criticalMax: 30 })], aboveRangeNote: 'Leukocytosis — infection, inflammation or leukemia.', belowRangeNote: 'Leukopenia — viral infection or marrow suppression.', inRangeNote: 'WBC normal.' },
      { order: 5, key: 'plt', label: 'Platelets', fieldType: 'number', dataType: 'number', unit: '10³/µL', rangeSets: [range(150, 450, { criticalMin: 50, criticalMax: 1000 })], aboveRangeNote: 'Thrombocytosis — reactive vs myeloproliferative.', belowRangeNote: 'Thrombocytopenia — bleeding risk below 50.', inRangeNote: 'Platelet count normal.' },
      { order: 6, key: 'mcv', label: 'Mean Corpuscular Volume (MCV)', fieldType: 'number', dataType: 'number', unit: 'fL', rangeSets: [range(80, 100)], aboveRangeNote: 'Macrocytosis — B12/folate deficiency, liver disease.', belowRangeNote: 'Microcytosis — iron deficiency, thalassemia.', inRangeNote: 'Normocytic.' },
      { order: 7, key: 'mch', label: 'Mean Corpuscular Hemoglobin (MCH)', fieldType: 'formula', dataType: 'number', unit: 'pg', formulaExpression: 'Math.round(({hgb} * 10 / {rbc}) * 10) / 10', rangeSets: [range(27, 33)], aboveRangeNote: 'Hyperchromic — spherocytosis.', belowRangeNote: 'Hypochromic — iron deficiency.', inRangeNote: 'Normochromic.' },
      { order: 8, key: 'mchc', label: 'MCHC', fieldType: 'formula', dataType: 'number', unit: 'g/dL', formulaExpression: 'Math.round(({hgb} * 100 / {hct}) * 10) / 10', rangeSets: [range(32, 36)], belowRangeNote: 'Hypochromia — iron deficiency anemia.', inRangeNote: 'Normal MCHC.' },
      { order: 9, key: 'rdw', label: 'RDW', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(11.5, 14.5)], aboveRangeNote: 'Anisocytosis — mixed anemia or early iron deficiency.' },
      { order: 10, key: 'neut', label: 'Neutrophils', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(40, 70)], aboveRangeNote: 'Neutrophilia — bacterial infection.', belowRangeNote: 'Neutropenia — viral, drug-induced.' },
      { order: 11, key: 'lymph', label: 'Lymphocytes', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(20, 40)], aboveRangeNote: 'Lymphocytosis — viral, lymphoproliferative.', belowRangeNote: 'Lymphopenia — stress, immunodeficiency.' },
      { order: 12, key: 'mono', label: 'Monocytes', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(2, 8)] },
      { order: 13, key: 'eos', label: 'Eosinophils', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(1, 4)], aboveRangeNote: 'Eosinophilia — allergy, parasitic infection.' },
      { order: 14, key: 'baso', label: 'Basophils', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(0, 1)] },
    ],
  },
  // ============ LIPID PROFILE ============
  {
    name: 'Lipid Profile',
    type: 'lab', category: 'biochemistry', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'tc', label: 'Total Cholesterol', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(125, 200, { criticalMax: 300 })], aboveRangeNote: 'Hypercholesterolemia — increased cardiovascular risk.', belowRangeNote: 'Low cholesterol — malabsorption, liver disease.', inRangeNote: 'Desirable total cholesterol.' },
      { order: 2, key: 'hdl', label: 'HDL Cholesterol', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(40, 60, { gender: 'male' }), range(50, 70, { gender: 'female' })], aboveRangeNote: 'High HDL — cardioprotective.', belowRangeNote: 'Low HDL — atherogenic risk factor.', inRangeNote: 'HDL desirable.' },
      { order: 3, key: 'ldl', label: 'LDL Cholesterol', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(0, 100, { criticalMax: 190 })], aboveRangeNote: 'High LDL — major ASCVD risk; consider statin.', inRangeNote: 'LDL optimal.' },
      { order: 4, key: 'tg', label: 'Triglycerides', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(0, 150, { criticalMax: 500 })], aboveRangeNote: 'Hypertriglyceridemia — pancreatitis risk >500.', inRangeNote: 'Triglycerides normal.' },
      { order: 5, key: 'vldl', label: 'VLDL Cholesterol', fieldType: 'formula', dataType: 'number', unit: 'mg/dL', formulaExpression: 'Math.round(({tg} / 5) * 10) / 10', rangeSets: [range(5, 40)], aboveRangeNote: 'Elevated VLDL — correlates with triglycerides.' },
      { order: 6, key: 'tc_hdl', label: 'TC/HDL Ratio', fieldType: 'formula', dataType: 'number', formulaExpression: 'Math.round(({tc} / {hdl}) * 100) / 100', rangeSets: [range(0, 5)], aboveRangeNote: 'Elevated ratio — increased cardiovascular risk.' },
      { order: 7, key: 'ldl_hdl', label: 'LDL/HDL Ratio', fieldType: 'formula', dataType: 'number', formulaExpression: 'Math.round(({ldl} / {hdl}) * 100) / 100', rangeSets: [range(0, 3.5)], aboveRangeNote: 'Elevated LDL/HDL ratio.' },
    ],
  },

  // ============ LIVER FUNCTION TEST ============
  {
    name: 'Liver Function Test (LFT)',
    type: 'lab', category: 'biochemistry', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'tbil', label: 'Total Bilirubin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(0.1, 1.2, { criticalMax: 3 })], aboveRangeNote: 'Jaundice — classify conjugated vs unconjugated.', inRangeNote: 'Bilirubin normal.' },
      { order: 2, key: 'dbil', label: 'Direct (Conjugated) Bilirubin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(0, 0.3)], aboveRangeNote: 'Conjugated hyperbilirubinemia — cholestasis/hepatobiliary.' },
      { order: 3, key: 'ibil', label: 'Indirect (Unconjugated) Bilirubin', fieldType: 'formula', dataType: 'number', unit: 'mg/dL', formulaExpression: 'Math.round(({tbil} - {dbil}) * 100) / 100', rangeSets: [range(0.1, 0.9)], aboveRangeNote: 'Unconjugated — hemolysis or Gilbert syndrome.' },
      { order: 4, key: 'alt', label: 'ALT (SGPT)', fieldType: 'number', dataType: 'number', unit: 'U/L', rangeSets: [range(7, 56, { criticalMax: 200 })], aboveRangeNote: 'Hepatocellular injury — viral, drug, fatty liver.', inRangeNote: 'ALT normal.' },
      { order: 5, key: 'ast', label: 'AST (SGOT)', fieldType: 'number', dataType: 'number', unit: 'U/L', rangeSets: [range(10, 40, { criticalMax: 200 })], aboveRangeNote: 'Elevated AST — hepatic, cardiac or muscle injury.' },
      { order: 6, key: 'ast_alt', label: 'AST/ALT Ratio', fieldType: 'formula', dataType: 'number', formulaExpression: 'Math.round(({ast} / {alt}) * 100) / 100', referenceNotes: [{ status: 'high', text: 'Ratio >2 — alcoholic liver disease pattern.', severity: 'warning' }, { status: 'normal', text: 'Ratio <1 — viral hepatitis pattern.', severity: 'info' }] },
      { order: 7, key: 'alp', label: 'Alkaline Phosphatase (ALP)', fieldType: 'number', dataType: 'number', unit: 'U/L', rangeSets: [range(44, 147)], aboveRangeNote: 'Cholestatic pattern — biliary obstruction, bone disease.' },
      { order: 8, key: 'tp', label: 'Total Protein', fieldType: 'number', dataType: 'number', unit: 'g/dL', rangeSets: [range(6.0, 8.3)], belowRangeNote: 'Hypoproteinemia — liver, renal or malnutrition.' },
      { order: 9, key: 'alb', label: 'Albumin', fieldType: 'number', dataType: 'number', unit: 'g/dL', rangeSets: [range(3.5, 5.5)], belowRangeNote: 'Hypoalbuminemia — chronic liver disease, nephrotic syndrome.' },
      { order: 10, key: 'glob', label: 'Globulin', fieldType: 'formula', dataType: 'number', unit: 'g/dL', formulaExpression: 'Math.round(({tp} - {alb}) * 100) / 100', rangeSets: [range(2.0, 3.5)] },
      { order: 11, key: 'ag', label: 'A/G Ratio', fieldType: 'formula', dataType: 'number', formulaExpression: 'Math.round(({alb} / {glob}) * 100) / 100', rangeSets: [range(1.1, 2.5)], belowRangeNote: 'Reversed A/G ratio — cirrhosis, chronic liver disease.' },
    ],
  },
  // ============ KIDNEY FUNCTION TEST ============
  {
    name: 'Kidney Function Test (KFT)',
    type: 'lab', category: 'biochemistry', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'urea', label: 'Blood Urea', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(15, 40)], aboveRangeNote: 'Elevated urea — renal impairment, dehydration, high protein intake.', belowRangeNote: 'Low urea — liver disease, malnutrition.' },
      { order: 2, key: 'bun', label: 'BUN', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(7, 20)], aboveRangeNote: 'Azotemia — pre-renal vs renal vs post-renal.' },
      { order: 3, key: 'creat', label: 'Serum Creatinine', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(0.7, 1.3, { gender: 'male' }), range(0.6, 1.1, { gender: 'female' })], aboveRangeNote: 'Elevated creatinine — impaired GFR, AKI vs CKD.', inRangeNote: 'Creatinine normal.' },
      { order: 4, key: 'uric', label: 'Uric Acid', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(3.4, 7.0, { gender: 'male' }), range(2.4, 6.0, { gender: 'female' })], aboveRangeNote: 'Hyperuricemia — gout, tumor lysis risk.' },
      { order: 5, key: 'na', label: 'Sodium', fieldType: 'number', dataType: 'number', unit: 'mEq/L', rangeSets: [range(135, 145, { criticalMin: 120, criticalMax: 160 })], aboveRangeNote: 'Hypernatremia — dehydration, diabetes insipidus.', belowRangeNote: 'Hyponatremia — SIADH, fluid overload.', inRangeNote: 'Sodium normal.' },
      { order: 6, key: 'k', label: 'Potassium', fieldType: 'number', dataType: 'number', unit: 'mEq/L', rangeSets: [range(3.5, 5.0, { criticalMin: 2.5, criticalMax: 6.5 })], aboveRangeNote: 'Hyperkalemia — arrhythmia risk, renal failure.', belowRangeNote: 'Hypokalemia — diuretics, GI loss.', inRangeNote: 'Potassium normal.' },
      { order: 7, key: 'cl', label: 'Chloride', fieldType: 'number', dataType: 'number', unit: 'mEq/L', rangeSets: [range(96, 106)], aboveRangeNote: 'Hyperchloremia — metabolic acidosis.', belowRangeNote: 'Hypochloremia — vomiting, diuretics.' },
      { order: 8, key: 'egfr', label: 'eGFR (CKD-EPI)', fieldType: 'formula', dataType: 'number', unit: 'mL/min/1.73m²', formulaExpression: 'Math.round(175 * Math.pow({creat}, -1.154) * Math.pow(40, -0.203))', rangeSets: [range(90, 200)], referenceNotes: [
        { status: 'normal', text: 'Normal kidney function (eGFR ≥ 90).', severity: 'info' },
        { status: 'low', text: 'CKD stage 2-3 — monitor renal function.', severity: 'warning' },
        { status: 'critical_low', text: 'CKD stage 4-5 — nephrology referral advised.', severity: 'critical' },
      ] },
    ],
  },

  // ============ THYROID PROFILE ============
  {
    name: 'Thyroid Profile',
    type: 'lab', category: 'biochemistry', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'tsh', label: 'TSH', fieldType: 'number', dataType: 'number', unit: 'µIU/mL', rangeSets: [range(0.4, 4.0)], aboveRangeNote: 'Elevated TSH — primary hypothyroidism.', belowRangeNote: 'Suppressed TSH — hyperthyroidism or overtreatment.', inRangeNote: 'Euthyroid.' },
      { order: 2, key: 't3', label: 'Total T3', fieldType: 'number', dataType: 'number', unit: 'ng/dL', rangeSets: [range(80, 200)], aboveRangeNote: 'High T3 — hyperthyroidism.', belowRangeNote: 'Low T3 — sick euthyroid, hypothyroidism.' },
      { order: 3, key: 't4', label: 'Total T4', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(5.0, 12.0)] },
      { order: 4, key: 'ft3', label: 'Free T3', fieldType: 'number', dataType: 'number', unit: 'pg/mL', rangeSets: [range(2.3, 4.2)] },
      { order: 5, key: 'ft4', label: 'Free T4', fieldType: 'number', dataType: 'number', unit: 'ng/dL', rangeSets: [range(0.8, 1.8)], belowRangeNote: 'Low free T4 — hypothyroidism.', aboveRangeNote: 'High free T4 — hyperthyroidism.' },
    ],
  },

  // ============ BLOOD SUGAR / DIABETES ============
  {
    name: 'Blood Sugar (Diabetes Panel)',
    type: 'lab', category: 'biochemistry', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'fbs', label: 'Fasting Blood Sugar', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(70, 100, { criticalMin: 50, criticalMax: 250 })], aboveRangeNote: 'Impaired fasting glucose or diabetes (≥126).', belowRangeNote: 'Hypoglycemia — assess for insulinoma or overdose.', inRangeNote: 'Fasting glucose normal.' },
      { order: 2, key: 'ppbs', label: 'Post-Prandial Blood Sugar', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(70, 140)], aboveRangeNote: 'Impaired glucose tolerance or diabetes (≥200).', inRangeNote: 'Post-prandial glucose normal.' },
      { order: 3, key: 'hba1c', label: 'HbA1c', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(4.0, 5.6)], aboveRangeNote: 'Prediabetes (5.7-6.4) or diabetes (≥6.5).', belowRangeNote: 'Low HbA1c — possible hemolysis.', inRangeNote: 'HbA1c normal.' },
      { order: 4, key: 'eag', label: 'Estimated Average Glucose (eAG)', fieldType: 'formula', dataType: 'number', unit: 'mg/dL', formulaExpression: 'Math.round((28.7 * {hba1c} - 46.7) * 10) / 10', rangeSets: [range(70, 126)], aboveRangeNote: 'Elevated average glucose — poor glycemic control.' },
    ],
  },
  // ============ COAGULATION PROFILE ============
  {
    name: 'Coagulation Profile',
    type: 'lab', category: 'hematology', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'pt', label: 'Prothrombin Time (PT)', fieldType: 'number', dataType: 'number', unit: 'sec', rangeSets: [range(11, 13.5)], aboveRangeNote: 'Prolonged PT — warfarin effect, liver disease, vitamin K deficiency.' },
      { order: 2, key: 'inr', label: 'INR', fieldType: 'number', dataType: 'number', rangeSets: [range(0.8, 1.1, { criticalMax: 4 })], aboveRangeNote: 'Elevated INR — bleeding risk; supratherapeutic anticoagulation.', belowRangeNote: 'Low INR — hypercoagulable state.', inRangeNote: 'INR normal.' },
      { order: 3, key: 'aptt', label: 'aPTT', fieldType: 'number', dataType: 'number', unit: 'sec', rangeSets: [range(30, 40)], aboveRangeNote: 'Prolonged aPTT — heparin effect, hemophilia, lupus anticoagulant.' },
    ],
  },

  // ============ INFLAMMATORY MARKERS ============
  {
    name: 'CRP & ESR (Inflammatory Markers)',
    type: 'lab', category: 'serology', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'crp', label: 'C-Reactive Protein (CRP)', fieldType: 'number', dataType: 'number', unit: 'mg/L', rangeSets: [range(0, 10)], aboveRangeNote: 'Elevated CRP — infection, inflammation, autoimmune flare.', inRangeNote: 'CRP normal.' },
      { order: 2, key: 'esr', label: 'Erythrocyte Sedimentation Rate (ESR)', fieldType: 'number', dataType: 'number', unit: 'mm/hr', rangeSets: [range(0, 15, { gender: 'male' }), range(0, 20, { gender: 'female' })], aboveRangeNote: 'Elevated ESR — non-specific inflammation; infection, malignancy, autoimmune.', inRangeNote: 'ESR normal.' },
    ],
  },

  // ============ IRON STUDIES ============
  {
    name: 'Iron Studies',
    type: 'lab', category: 'biochemistry', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'iron', label: 'Serum Iron', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(65, 175, { gender: 'male' }), range(50, 170, { gender: 'female' })], aboveRangeNote: 'Iron overload — hemochromatosis.', belowRangeNote: 'Iron deficiency.', inRangeNote: 'Serum iron normal.' },
      { order: 2, key: 'tibc', label: 'Total Iron Binding Capacity (TIBC)', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(250, 450)], aboveRangeNote: 'High TIBC — iron deficiency.', belowRangeNote: 'Low TIBC — chronic disease, iron overload.' },
      { order: 3, key: 'ferritin', label: 'Ferritin', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(20, 250, { gender: 'male' }), range(10, 120, { gender: 'female' })], aboveRangeNote: 'High ferritin — inflammation or iron overload.', belowRangeNote: 'Low ferritin — depleted iron stores.', inRangeNote: 'Ferritin normal.' },
      { order: 4, key: 'tsat', label: 'Transferrin Saturation', fieldType: 'formula', dataType: 'number', unit: '%', formulaExpression: 'Math.round(({iron} / {tibc}) * 1000) / 10', rangeSets: [range(20, 50)], aboveRangeNote: 'High saturation — hemochromatosis.', belowRangeNote: 'Low saturation — iron deficiency.' },
    ],
  },

  // ============ CARDIAC MARKERS ============
  {
    name: 'Cardiac Markers',
    type: 'lab', category: 'cardiac', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'trop', label: 'Troponin I', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 0.04)], aboveRangeNote: 'Elevated troponin — myocardial injury/ischemia.', inRangeNote: 'Troponin normal.' },
      { order: 2, key: 'ckmb', label: 'CK-MB', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 5)], aboveRangeNote: 'Elevated CK-MB — myocardial injury.' },
      { order: 3, key: 'ldh', label: 'LDH', fieldType: 'number', dataType: 'number', unit: 'U/L', rangeSets: [range(140, 280)], aboveRangeNote: 'Elevated LDH — tissue injury, hemolysis, malignancy.' },
    ],
  },

  // ============ URINALYSIS ============
  {
    name: 'Urinalysis',
    type: 'lab', category: 'urinalysis', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'ph', label: 'Urine pH', fieldType: 'number', dataType: 'number', rangeSets: [range(4.5, 8.0)] },
      { order: 2, key: 'sg', label: 'Specific Gravity', fieldType: 'number', dataType: 'number', rangeSets: [range(1.005, 1.030)], aboveRangeNote: 'Concentrated urine — dehydration.', belowRangeNote: 'Dilute urine — overhydration, diabetes insipidus.' },
      { order: 3, key: 'protein', label: 'Protein', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Negative', value: 'negative' }, { label: 'Trace', value: 'trace' }, { label: '1+', value: '1' }, { label: '2+', value: '2' }, { label: '3+', value: '3' }], aboveRangeNote: 'Proteinuria — renal disease, pre-eclampsia.' },
      { order: 4, key: 'glucose', label: 'Glucose', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Negative', value: 'negative' }, { label: 'Trace', value: 'trace' }, { label: '1+', value: '1' }, { label: '2+', value: '2' }], aboveRangeNote: 'Glycosuria — diabetes mellitus.' },
      { order: 5, key: 'ketones', label: 'Ketones', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Negative', value: 'negative' }, { label: 'Trace', value: 'trace' }, { label: '1+', value: '1' }], aboveRangeNote: 'Ketonuria — diabetic ketoacidosis, starvation.' },
      { order: 6, key: 'wbc_u', label: 'WBC / HPF', fieldType: 'number', dataType: 'number', unit: '/HPF', rangeSets: [range(0, 5)], aboveRangeNote: 'Pyuria — urinary tract infection.' },
      { order: 7, key: 'rbc_u', label: 'RBC / HPF', fieldType: 'number', dataType: 'number', unit: '/HPF', rangeSets: [range(0, 3)], aboveRangeNote: 'Hematuria — stones, infection, glomerulonephritis.' },
    ],
  },
  // ============ CLINICAL: VITAL SIGNS ============
  {
    name: 'Vital Signs',
    type: 'clinical', category: 'vitals', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'sys', label: 'Systolic BP', fieldType: 'number', dataType: 'number', unit: 'mmHg', rangeSets: [range(90, 140, { criticalMin: 80, criticalMax: 180 })], aboveRangeNote: 'Hypertension — recheck, consider antihypertensive.', belowRangeNote: 'Hypotension — assess for shock.', inRangeNote: 'BP normal.' },
      { order: 2, key: 'dia', label: 'Diastolic BP', fieldType: 'number', dataType: 'number', unit: 'mmHg', rangeSets: [range(60, 90, { criticalMin: 50, criticalMax: 120 })] },
      { order: 3, key: 'hr', label: 'Heart Rate', fieldType: 'number', dataType: 'number', unit: 'bpm', rangeSets: [range(60, 100, { criticalMin: 40, criticalMax: 150 })], aboveRangeNote: 'Tachycardia — pain, fever, hypovolemia.', belowRangeNote: 'Bradycardia — heart block, hypothermia.' },
      { order: 4, key: 'rr', label: 'Respiratory Rate', fieldType: 'number', dataType: 'number', unit: '/min', rangeSets: [range(12, 20, { criticalMin: 8, criticalMax: 30 })], aboveRangeNote: 'Tachypnea — respiratory distress.', belowRangeNote: 'Bradypnea — respiratory depression.' },
      { order: 5, key: 'temp', label: 'Temperature', fieldType: 'number', dataType: 'number', unit: '°C', rangeSets: [range(36.5, 37.5, { criticalMin: 35, criticalMax: 39 })], aboveRangeNote: 'Fever — assess for infection.', belowRangeNote: 'Hypothermia.' },
      { order: 6, key: 'spo2', label: 'SpO₂', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(95, 100, { criticalMin: 90 })], belowRangeNote: 'Hypoxemia — consider supplemental oxygen.', inRangeNote: 'Oxygen saturation normal.' },
    ],
  },

  // ============ CLINICAL: GLASGOW COMA SCALE ============
  {
    name: 'Glasgow Coma Scale (GCS)',
    type: 'clinical', category: 'neurological', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'eye', label: 'Eye Opening', fieldType: 'dropdown', dataType: 'number', options: [{ label: '4 - Spontaneous', value: 4 }, { label: '3 - To voice', value: 3 }, { label: '2 - To pain', value: 2 }, { label: '1 - None', value: 1 }] },
      { order: 2, key: 'verbal', label: 'Verbal Response', fieldType: 'dropdown', dataType: 'number', options: [{ label: '5 - Oriented', value: 5 }, { label: '4 - Confused', value: 4 }, { label: '3 - Words', value: 3 }, { label: '2 - Sounds', value: 2 }, { label: '1 - None', value: 1 }] },
      { order: 3, key: 'motor', label: 'Motor Response', fieldType: 'dropdown', dataType: 'number', options: [{ label: '6 - Obeys commands', value: 6 }, { label: '5 - Localizes pain', value: 5 }, { label: '4 - Withdraws', value: 4 }, { label: '3 - Flexion', value: 3 }, { label: '2 - Extension', value: 2 }, { label: '1 - None', value: 1 }] },
      { order: 4, key: 'gcs', label: 'Total GCS', fieldType: 'formula', dataType: 'number', formulaExpression: '({eye} + {verbal} + {motor})', rangeSets: [range(13, 15)], referenceNotes: [
        { status: 'normal', text: 'Mild or no head injury (13-15).', severity: 'info' },
        { status: 'low', text: 'Moderate head injury (9-12) — close monitoring.', severity: 'warning' },
        { status: 'critical_low', text: 'Severe head injury (≤8) — intubation likely, urgent neurosurgery consult.', severity: 'critical' },
      ] },
    ],
  },

  // ============ CLINICAL: SOAP NOTE ============
  {
    name: 'SOAP Note',
    type: 'clinical', category: 'general', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'subjective', label: 'Subjective (S)', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Chief complaint, history of present illness, review of systems.' },
      { order: 2, key: 'objective', label: 'Objective (O)', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Physical exam findings, vitals, investigations.' },
      { order: 3, key: 'assessment', label: 'Assessment (A)', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Differential diagnosis or working diagnosis.' },
      { order: 4, key: 'plan', label: 'Plan (P)', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Investigations, treatment, referrals, follow-up.' },
    ],
  },

  // ============ CLINICAL: DIABETIC FOOT EXAM (conditional) ============
  {
    name: 'Diabetic Foot Assessment',
    type: 'clinical', category: 'general', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'diabetic', label: 'Is the patient diabetic?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }] },
      { order: 2, key: 'monofilament', label: 'Monofilament Sensation', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Intact', value: 'intact' }, { label: 'Reduced', value: 'reduced' }, { label: 'Absent', value: 'absent' }], showWhen: { fieldKey: 'diabetic', operator: 'equals', value: 'yes' }, alwaysShowNote: 'Loss of protective sensation increases ulcer risk.' },
      { order: 3, key: 'ulcer', label: 'Active Foot Ulcer?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No', value: 'no' }, { label: 'Yes', value: 'yes' }], showWhen: { fieldKey: 'diabetic', operator: 'equals', value: 'yes' } },
      { order: 4, key: 'ulcer_grade', label: 'Wagner Grade', fieldType: 'dropdown', dataType: 'string', options: [{ label: '0', value: '0' }, { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }, { label: '5', value: '5' }], showWhen: { fieldKey: 'ulcer', operator: 'equals', value: 'yes' } },
    ],
  },
  // ============ LAB: COMPREHENSIVE METABOLIC PANEL ============
  {
    name: 'Comprehensive Metabolic Panel (CMP)',
    type: 'lab', category: 'metabolic', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'glucose', label: 'Fasting Glucose', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(70, 99, { criticalMin: 50, criticalMax: 450 })], aboveRangeNote: 'Hyperglycemia — assess for diabetes.', belowRangeNote: 'Hypoglycemia — urgent correction.', inRangeNote: 'Glucose normal.' },
      { order: 2, key: 'bun', label: 'Blood Urea Nitrogen (BUN)', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(7, 20, { criticalMax: 100 })], aboveRangeNote: 'Azotemia — dehydration or renal impairment.', belowRangeNote: 'Low BUN — liver disease or malnutrition.' },
      { order: 3, key: 'creatinine', label: 'Creatinine', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(0.7, 1.3, { gender: 'male' }), range(0.6, 1.1, { gender: 'female' })], aboveRangeNote: 'Renal dysfunction — correlate with eGFR.' },
      { order: 4, key: 'egfr', label: 'eGFR (CKD-EPI)', fieldType: 'number', dataType: 'number', unit: 'mL/min/1.73m²', rangeSets: [range(90, 140)], belowRangeNote: 'Chronic kidney disease — stage by eGFR.', criticalLowNote: 'Kidney failure (CKD stage 5) — dialysis evaluation.' },
      { order: 5, key: 'sodium', label: 'Sodium (Na+)', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(135, 145, { criticalMin: 120, criticalMax: 160 })], aboveRangeNote: 'Hypernatremia — dehydration or excess intake.', belowRangeNote: 'Hyponatremia — SIADH, CHF, or fluid overload.', criticalHighNote: 'Severe hypernatremia — neurological risk.', criticalLowNote: 'Severe hyponatremia — seizures/coma risk.' },
      { order: 6, key: 'potassium', label: 'Potassium (K+)', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(3.5, 5.0, { criticalMin: 2.5, criticalMax: 6.5 })], aboveRangeNote: 'Hyperkalemia — renal failure or drugs.', belowRangeNote: 'Hypokalemia — diuretics, GI loss.', criticalHighNote: 'Cardiac arrhythmia risk — ECG + treatment.', criticalLowNote: 'Critical hypokalemia — urgent replacement.' },
      { order: 7, key: 'chloride', label: 'Chloride (Cl-)', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(98, 106)], aboveRangeNote: 'Hyperchloremia — metabolic acidosis pattern.', belowRangeNote: 'Hypochloremia — vomiting or diuretics.' },
      { order: 8, key: 'co2', label: 'CO2 / Bicarbonate', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(22, 29, { criticalMin: 10, criticalMax: 40 })], aboveRangeNote: 'Metabolic alkalosis.', belowRangeNote: 'Metabolic acidosis.' },
      { order: 9, key: 'calcium', label: 'Calcium', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(8.5, 10.2, { criticalMin: 6.5, criticalMax: 13 })], aboveRangeNote: 'Hypercalcemia — malignancy or hyperparathyroidism.', belowRangeNote: 'Hypocalcemia — vitamin D deficiency.' },
      { order: 10, key: 'magnesium', label: 'Magnesium', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(1.7, 2.2, { criticalMin: 1.0 })], aboveRangeNote: 'Hypermagnesemia — renal failure.', belowRangeNote: 'Hypomagnesemia — refeeding or diuretics.' },
      { order: 11, key: 'phosphate', label: 'Phosphate', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(2.5, 4.5)], aboveRangeNote: 'Hyperphosphatemia — renal failure.', belowRangeNote: 'Hypophosphatemia.' },
      { order: 12, key: 'albumin', label: 'Albumin', fieldType: 'number', dataType: 'number', unit: 'g/dL', rangeSets: [range(3.5, 5.0, { criticalMin: 2.0 })], belowRangeNote: 'Hypoalbuminemia — liver disease, nephrotic syndrome, malnutrition.' },
      { order: 13, key: 'total_protein', label: 'Total Protein', fieldType: 'number', dataType: 'number', unit: 'g/dL', rangeSets: [range(6.0, 8.3)], aboveRangeNote: 'Dehydration or gammopathy.', belowRangeNote: 'Liver disease or malnutrition.' },
      { order: 14, key: 'alp', label: 'Alkaline Phosphatase (ALP)', fieldType: 'number', dataType: 'number', unit: 'U/L', rangeSets: [range(44, 147)], aboveRangeNote: 'Cholestasis or bone disease.' },
      { order: 15, key: 'alt', label: 'Alanine Aminotransferase (ALT)', fieldType: 'number', dataType: 'number', unit: 'U/L', rangeSets: [range(7, 56, { criticalMax: 1000 })], aboveRangeNote: 'Hepatocellular injury.', criticalHighNote: 'Marked transaminitis — acute hepatitis.' },
      { order: 16, key: 'ast', label: 'Aspartate Aminotransferase (AST)', fieldType: 'number', dataType: 'number', unit: 'U/L', rangeSets: [range(10, 40)], aboveRangeNote: 'Liver, muscle, or cardiac injury.' },
      { order: 17, key: 'total_bili', label: 'Total Bilirubin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(0.1, 1.2)], aboveRangeNote: 'Jaundice — pre-hepatic, hepatic or obstructive.' },
    ],
  },

  // ============ LAB: ARTERIAL BLOOD GAS ============
  {
    name: 'Arterial Blood Gas (ABG)',
    type: 'lab', category: 'blood_gas', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'ph', label: 'pH', fieldType: 'number', dataType: 'number', rangeSets: [range(7.35, 7.45, { criticalMin: 7.2, criticalMax: 7.6 })], aboveRangeNote: 'Alkalemia.', belowRangeNote: 'Acidemia.', criticalLowNote: 'Severe acidosis — respiratory/metabolic failure.' },
      { order: 2, key: 'paco2', label: 'PaCO2', fieldType: 'number', dataType: 'number', unit: 'mmHg', rangeSets: [range(35, 45, { criticalMin: 20, criticalMax: 60 })], aboveRangeNote: 'Respiratory acidosis (hypoventilation).', belowRangeNote: 'Respiratory alkalosis (hyperventilation).' },
      { order: 3, key: 'pao2', label: 'PaO2', fieldType: 'number', dataType: 'number', unit: 'mmHg', rangeSets: [range(80, 100, { criticalMin: 60 })], belowRangeNote: 'Hypoxemia — assess oxygenation.', criticalLowNote: 'Severe hypoxemia — respiratory failure.' },
      { order: 4, key: 'hco3', label: 'Bicarbonate (HCO3-)', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(22, 26, { criticalMin: 12, criticalMax: 40 })], aboveRangeNote: 'Metabolic alkalosis.', belowRangeNote: 'Metabolic acidosis.' },
      { order: 5, key: 'base_excess', label: 'Base Excess', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(-2, 2)], aboveRangeNote: 'Metabolic alkalosis.', belowRangeNote: 'Metabolic acidosis.' },
      { order: 6, key: 'o2_sat', label: 'O2 Saturation (SaO2)', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(95, 100, { criticalMin: 90 })], belowRangeNote: 'Desaturation — supplemental O2.', criticalLowNote: 'Severe hypoxemia.' },
      { order: 7, key: 'lactate', label: 'Lactate', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(0.5, 2.2, { criticalMax: 4 })], aboveRangeNote: 'Tissue hypoperfusion / sepsis.', criticalHighNote: 'Elevated lactate — shock, resuscitate.' },
      { order: 8, key: 'cohb', label: 'Carboxyhemoglobin (COHb)', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(0, 2, { criticalMax: 15 })], aboveRangeNote: 'Smoking or CO exposure.', criticalHighNote: 'Carbon monoxide poisoning — high-flow O2.' },
      { order: 9, key: 'methb', label: 'Methemoglobin (MetHb)', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(0, 1.5, { criticalMax: 10 })], criticalHighNote: 'Methemoglobinemia — methylene blue.' },
      { order: 10, key: 'ionized_ca', label: 'Ionized Calcium', fieldType: 'number', dataType: 'number', unit: 'mmol/L', rangeSets: [range(1.15, 1.32, { criticalMin: 0.8, criticalMax: 1.5 })], aboveRangeNote: 'Hypercalcemia.', belowRangeNote: 'Hypocalcemia.' },
    ],
  },

  // ============ LAB: DIABETES PANEL ============
  {
    name: 'Diabetes Panel',
    type: 'lab', category: 'endocrinology', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'fasting_glucose', label: 'Fasting Plasma Glucose', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(70, 99, { criticalMin: 50, criticalMax: 450 })], referenceNotes: [
        { status: 'normal', text: 'Normal fasting glucose (<100 mg/dL).', severity: 'info' },
        { status: 'high', text: 'Prediabetes (100-125) or diabetes (≥126) — confirm with HbA1c/OGTT.', severity: 'warning' },
        { status: 'critical_low', text: 'Severe hypoglycemia — treat immediately.', severity: 'critical' },
        { status: 'critical_high', text: 'Hyperglycemic crisis — check ketones.', severity: 'critical' },
      ] },
      { order: 2, key: 'hba1c', label: 'HbA1c', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(4.0, 5.6)], referenceNotes: [
        { status: 'normal', text: 'Normoglycemia (<5.7%).', severity: 'info' },
        { status: 'high', text: 'Prediabetes (5.7-6.4%) or diabetes (≥6.5%).', severity: 'warning' },
      ] },
      { order: 3, key: 'eag', label: 'Estimated Average Glucose (eAG)', fieldType: 'formula', dataType: 'number', unit: 'mg/dL', formulaExpression: '(28.7 * {hba1c} - 46.7)', rangeSets: [range(70, 126)], alwaysShowNote: 'eAG derived from HbA1c (ADAG formula: 28.7×A1c − 46.7).' },
      { order: 4, key: 'insulin', label: 'Fasting Insulin', fieldType: 'number', dataType: 'number', unit: 'mU/L', rangeSets: [range(2.6, 24.9)], aboveRangeNote: 'Insulin resistance.', belowRangeNote: 'Type 1 diabetes.' },
      { order: 5, key: 'c_peptide', label: 'C-Peptide', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0.8, 3.1)], aboveRangeNote: 'Insulin resistance / type 2.', belowRangeNote: 'Type 1 diabetes or exogenous insulin.' },
      { order: 6, key: 'fructosamine', label: 'Fructosamine', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(200, 285)], alwaysShowNote: 'Reflects 2-3 week glycemic control.' },
    ],
  },

  // ============ LAB: TUMOR MARKERS ============
  {
    name: 'Tumor Markers',
    type: 'lab', category: 'oncology', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'afp', label: 'Alpha-Fetoprotein (AFP)', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 8.1)], aboveRangeNote: 'Hepatocellular carcinoma or germ cell tumor.' },
      { order: 2, key: 'cea', label: 'Carcinoembryonic Antigen (CEA)', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 3.0)], aboveRangeNote: 'Colorectal/lung/breast cancer or smoking.' },
      { order: 3, key: 'ca125', label: 'CA-125', fieldType: 'number', dataType: 'number', unit: 'U/mL', rangeSets: [range(0, 35)], aboveRangeNote: 'Ovarian cancer or benign pelvic disease.' },
      { order: 4, key: 'ca153', label: 'CA 15-3', fieldType: 'number', dataType: 'number', unit: 'U/mL', rangeSets: [range(0, 30)], aboveRangeNote: 'Breast cancer monitoring.' },
      { order: 5, key: 'ca199', label: 'CA 19-9', fieldType: 'number', dataType: 'number', unit: 'U/mL', rangeSets: [range(0, 37)], aboveRangeNote: 'Pancreatic or biliary malignancy.' },
      { order: 6, key: 'psa', label: 'Total PSA', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 4)], aboveRangeNote: 'Prostate cancer vs BPH/prostatitis.' },
      { order: 7, key: 'fpsa', label: 'Free PSA', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 1.5)], alwaysShowNote: 'Low free/total PSA ratio (<0.15) increases cancer risk.' },
      { order: 8, key: 'beta_hcg', label: 'beta-hCG', fieldType: 'number', dataType: 'number', unit: 'mIU/mL', rangeSets: [range(0, 5)], aboveRangeNote: 'Pregnancy or trophoblastic/germ cell tumor.' },
      { order: 9, key: 'he4', label: 'HE4', fieldType: 'number', dataType: 'number', unit: 'pmol/L', rangeSets: [range(0, 140)], aboveRangeNote: 'Ovarian cancer marker.' },
      { order: 10, key: 'thyroglobulin', label: 'Thyroglobulin', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(1.4, 29)], alwaysShowNote: 'Post-thyroidectomy target is undetectable.' },
      { order: 11, key: 'scc', label: 'SCC Antigen', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 1.5)], aboveRangeNote: 'Squamous cell carcinoma.' },
      { order: 12, key: 'b2m', label: 'Beta-2-Microglobulin', fieldType: 'number', dataType: 'number', unit: 'mg/L', rangeSets: [range(0.8, 2.2)], aboveRangeNote: 'Myeloma, lymphoma, or renal disease.' },
    ],
  },

  // ============ LAB: REPRODUCTIVE & SEX HORMONES ============
  {
    name: 'Reproductive & Sex Hormones',
    type: 'lab', category: 'endocrinology', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'fsh', label: 'Follicle-Stimulating Hormone (FSH)', fieldType: 'number', dataType: 'number', unit: 'mIU/mL', rangeSets: [range(1.5, 12.4, { gender: 'male' }), range(3.5, 12.5, { gender: 'female' })], alwaysShowNote: 'Female ranges vary by menstrual phase / menopause.' },
      { order: 2, key: 'lh', label: 'Luteinizing Hormone (LH)', fieldType: 'number', dataType: 'number', unit: 'mIU/mL', rangeSets: [range(1.7, 8.6, { gender: 'male' }), range(2.4, 12.6, { gender: 'female' })], alwaysShowNote: 'Mid-cycle surge is markedly higher.' },
      { order: 3, key: 'estradiol', label: 'Estradiol (E2)', fieldType: 'number', dataType: 'number', unit: 'pg/mL', rangeSets: [range(10, 40, { gender: 'male' }), range(15, 350, { gender: 'female' })], alwaysShowNote: 'Wide female variation by cycle phase.' },
      { order: 4, key: 'progesterone', label: 'Progesterone', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0.1, 0.2, { gender: 'male' }), range(0.2, 1.4, { gender: 'female' })], alwaysShowNote: 'Luteal phase >5 ng/mL confirms ovulation.' },
      { order: 5, key: 'prolactin', label: 'Prolactin', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(4, 15, { gender: 'male' }), range(4, 23, { gender: 'female' })], aboveRangeNote: 'Hyperprolactinemia — pituitary adenoma or drugs.' },
      { order: 6, key: 'testosterone', label: 'Total Testosterone', fieldType: 'number', dataType: 'number', unit: 'ng/dL', rangeSets: [range(300, 1000, { gender: 'male' }), range(15, 70, { gender: 'female' })], belowRangeNote: 'Hypogonadism.' },
      { order: 7, key: 'free_testosterone', label: 'Free Testosterone', fieldType: 'number', dataType: 'number', unit: 'pg/mL', rangeSets: [range(50, 210, { gender: 'male' }), range(1, 8.5, { gender: 'female' })] },
      { order: 8, key: 'dheas', label: 'DHEA-Sulfate', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(80, 560, { gender: 'male' }), range(35, 430, { gender: 'female' })], aboveRangeNote: 'Adrenal androgen excess (PCOS, adrenal tumor).' },
      { order: 9, key: 'shbg', label: 'SHBG', fieldType: 'number', dataType: 'number', unit: 'nmol/L', rangeSets: [range(10, 57, { gender: 'male' }), range(18, 144, { gender: 'female' })] },
      { order: 10, key: 'cortisol', label: 'Cortisol (AM)', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(6, 23)], aboveRangeNote: 'Cushing syndrome.', belowRangeNote: 'Adrenal insufficiency.' },
      { order: 11, key: 'pth', label: 'Parathyroid Hormone (PTH)', fieldType: 'number', dataType: 'number', unit: 'pg/mL', rangeSets: [range(15, 65)], aboveRangeNote: 'Hyperparathyroidism.', belowRangeNote: 'Hypoparathyroidism.' },
      { order: 12, key: 'gh', label: 'Growth Hormone (GH)', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 3)], aboveRangeNote: 'Acromegaly (if IGF-1 also elevated).' },
      { order: 13, key: 'amh', label: 'Anti-Müllerian Hormone (AMH)', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(1.0, 4.0)], belowRangeNote: 'Diminished ovarian reserve.', aboveRangeNote: 'PCOS.' },
    ],
  },

  // ============ LAB: IMMUNOLOGY & INFLAMMATION ============
  {
    name: 'Immunology & Inflammation',
    type: 'lab', category: 'immunology', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'igg', label: 'Immunoglobulin G (IgG)', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(700, 1600)], belowRangeNote: 'Immunodeficiency.', aboveRangeNote: 'Chronic infection or gammopathy.' },
      { order: 2, key: 'iga', label: 'Immunoglobulin A (IgA)', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(70, 400)], belowRangeNote: 'Selective IgA deficiency.' },
      { order: 3, key: 'igm', label: 'Immunoglobulin M (IgM)', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(40, 230)] },
      { order: 4, key: 'ige', label: 'Immunoglobulin E (IgE)', fieldType: 'number', dataType: 'number', unit: 'IU/mL', rangeSets: [range(0, 100)], aboveRangeNote: 'Allergy or parasitic infection.' },
      { order: 5, key: 'c3', label: 'Complement C3', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(90, 180)], belowRangeNote: 'Consumption in SLE/glomerulonephritis.' },
      { order: 6, key: 'c4', label: 'Complement C4', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(10, 40)], belowRangeNote: 'Low in active SLE.' },
      { order: 7, key: 'hscrp', label: 'hs-CRP', fieldType: 'number', dataType: 'number', unit: 'mg/L', rangeSets: [range(0, 3)], aboveRangeNote: 'Inflammation; cardiovascular risk if persistently >3.' },
      { order: 8, key: 'aso', label: 'Antistreptolysin O (ASO)', fieldType: 'number', dataType: 'number', unit: 'IU/mL', rangeSets: [range(0, 200)], aboveRangeNote: 'Recent streptococcal infection.' },
      { order: 9, key: 'rf', label: 'Rheumatoid Factor (RF)', fieldType: 'number', dataType: 'number', unit: 'IU/mL', rangeSets: [range(0, 14)], aboveRangeNote: 'Rheumatoid arthritis (also other CTDs).' },
      { order: 10, key: 'haptoglobin', label: 'Haptoglobin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(30, 200)], belowRangeNote: 'Hemolytic anemia.' },
      { order: 11, key: 'ceruloplasmin', label: 'Ceruloplasmin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(20, 60)], belowRangeNote: 'Wilson disease.' },
      { order: 12, key: 'transferrin', label: 'Transferrin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(200, 360)], aboveRangeNote: 'Iron deficiency.', belowRangeNote: 'Chronic inflammation or iron overload.' },
      { order: 13, key: 'prealbumin', label: 'Prealbumin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(16, 40)], belowRangeNote: 'Malnutrition.' },
      { order: 14, key: 'a1at', label: 'Alpha-1-Antitrypsin', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(100, 200)], belowRangeNote: 'A1AT deficiency — early emphysema.' },
    ],
  },

  // ============ LAB: VITAMINS & TRACE ELEMENTS ============
  {
    name: 'Vitamins & Trace Elements',
    type: 'lab', category: 'nutrition', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'b12', label: 'Vitamin B12', fieldType: 'number', dataType: 'number', unit: 'pg/mL', rangeSets: [range(200, 900)], belowRangeNote: 'B12 deficiency — anemia and neuropathy.', aboveRangeNote: 'Supplementation or myeloproliferative disease.' },
      { order: 2, key: 'folate', label: 'Folate', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(3, 17)], belowRangeNote: 'Folate deficiency.' },
      { order: 3, key: 'vitamin_d', label: 'Vitamin D (25-OH)', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(30, 100)], belowRangeNote: 'Insufficiency (20-30) or deficiency (<20) — supplement.', aboveRangeNote: 'Possible toxicity if very high.' },
      { order: 4, key: 'homocysteine', label: 'Homocysteine', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(4, 15)], aboveRangeNote: 'Cardiovascular risk; B-vitamin deficiency.' },
      { order: 5, key: 'zinc', label: 'Zinc', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(60, 120)], belowRangeNote: 'Zinc deficiency.' },
      { order: 6, key: 'copper', label: 'Copper', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(70, 140)], belowRangeNote: 'Copper deficiency or Wilson disease.', aboveRangeNote: 'Wilson disease or toxicity.' },
      { order: 7, key: 'selenium', label: 'Selenium', fieldType: 'number', dataType: 'number', unit: 'µg/L', rangeSets: [range(70, 150)], belowRangeNote: 'Selenium deficiency.' },
      { order: 8, key: 'lead', label: 'Lead (Blood)', fieldType: 'number', dataType: 'number', unit: 'µg/dL', rangeSets: [range(0, 5)], aboveRangeNote: 'Elevated lead — investigate exposure.', criticalHighNote: 'Lead toxicity — chelation indicated.' },
      { order: 9, key: 'mercury', label: 'Mercury (Blood)', fieldType: 'number', dataType: 'number', unit: 'µg/L', rangeSets: [range(0, 10)], aboveRangeNote: 'Mercury exposure.' },
      { order: 10, key: 'arsenic', label: 'Arsenic (Blood)', fieldType: 'number', dataType: 'number', unit: 'µg/L', rangeSets: [range(0, 12)], aboveRangeNote: 'Arsenic exposure.' },
    ],
  },

  // ============ LAB: NEWBORN SCREENING (METABOLIC) ============
  {
    name: 'Newborn Screening (Metabolic)',
    type: 'lab', category: 'newborn', headerType: 'lab_report',
    fields: [
      { order: 1, key: 'phe', label: 'Phenylalanine', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(20, 120)], aboveRangeNote: 'Possible PKU — confirmatory testing.', criticalHighNote: 'Very high — classic PKU.' },
      { order: 2, key: 'leucine', label: 'Leucine', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(40, 250)], aboveRangeNote: 'Maple syrup urine disease (MSUD).' },
      { order: 3, key: 'methionine', label: 'Methionine', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(10, 60)], aboveRangeNote: 'Homocystinuria.' },
      { order: 4, key: 'tyrosine', label: 'Tyrosine', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(30, 200)], aboveRangeNote: 'Tyrosinemia.' },
      { order: 5, key: 'citrulline', label: 'Citrulline', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(10, 50)], aboveRangeNote: 'Citrullinemia / urea cycle defect.' },
      { order: 6, key: 'c3', label: 'Propionylcarnitine (C3)', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(0, 5.5)], aboveRangeNote: 'Propionic/methylmalonic acidemia.' },
      { order: 7, key: 'c5oh', label: '3-OH-Isovalerylcarnitine (C5-OH)', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(0, 1.2)], aboveRangeNote: 'Biotinidase deficiency or organic acidemia.' },
      { order: 8, key: 'c8', label: 'Octanoylcarnitine (C8)', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(0, 0.4)], aboveRangeNote: 'MCAD deficiency.' },
      { order: 9, key: 'c16', label: 'Palmitoylcarnitine (C16)', fieldType: 'number', dataType: 'number', unit: 'µmol/L', rangeSets: [range(0, 6)], aboveRangeNote: 'CPT-II / fatty acid oxidation defect.' },
      { order: 10, key: 'tsh_newborn', label: 'TSH (Neonatal)', fieldType: 'number', dataType: 'number', unit: 'mIU/L', rangeSets: [range(0, 20)], aboveRangeNote: 'Congenital hypothyroidism — confirm.' },
      { order: 11, key: 'ohp17', label: '17-OH-Progesterone', fieldType: 'number', dataType: 'number', unit: 'ng/mL', rangeSets: [range(0, 20)], aboveRangeNote: 'Congenital adrenal hyperplasia.' },
    ],
  },

  // ============ CLINICAL: DISCHARGE SUMMARY ============
  {
    name: 'Discharge Summary',
    type: 'clinical', category: 'discharge', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'admit_dx', label: 'Admission Diagnosis', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'discharge_dx', label: 'Primary Discharge Diagnosis', fieldType: 'text', dataType: 'string', alwaysShowNote: 'Use ICD-10 where available.' },
      { order: 3, key: 'secondary_dx', label: 'Secondary Diagnoses', fieldType: 'textarea', dataType: 'string' },
      { order: 4, key: 'procedures', label: 'Procedures Performed', fieldType: 'textarea', dataType: 'string' },
      { order: 5, key: 'hospital_course', label: 'Hospital Course', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Summarize key events, investigations and response to treatment.' },
      { order: 6, key: 'discharge_meds', label: 'Discharge Medications', fieldType: 'textarea', dataType: 'string' },
      { order: 7, key: 'followup', label: 'Follow-up Plan', fieldType: 'textarea', dataType: 'string' },
      { order: 8, key: 'disposition', label: 'Discharge Disposition', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Home', value: 'home' }, { label: 'Home with home health', value: 'home_health' }, { label: 'Rehabilitation facility', value: 'rehab' }, { label: 'Skilled nursing facility', value: 'snf' }, { label: 'Against medical advice', value: 'ama' }, { label: 'Expired', value: 'expired' }] },
      { order: 9, key: 'length_of_stay', label: 'Length of Stay (days)', fieldType: 'number', dataType: 'number', unit: 'days' },
    ],
  },

  // ============ CLINICAL: EMERGENCY DEPARTMENT NOTE ============
  {
    name: 'Emergency Department Note',
    type: 'clinical', category: 'emergency', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'chief_complaint', label: 'Chief Complaint', fieldType: 'text', dataType: 'string' },
      { order: 2, key: 'hpi', label: 'History of Present Illness', fieldType: 'textarea', dataType: 'string' },
      { order: 3, key: 'pmh', label: 'Past Medical History', fieldType: 'textarea', dataType: 'string' },
      { order: 4, key: 'meds_allergies', label: 'Medications & Allergies', fieldType: 'textarea', dataType: 'string' },
      { order: 5, key: 'vitals', label: 'Vital Signs', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'BP, HR, RR, Temp, SpO2.' },
      { order: 6, key: 'exam', label: 'Physical Examination', fieldType: 'textarea', dataType: 'string' },
      { order: 7, key: 'investigations', label: 'Investigations', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Labs, ECG, imaging.' },
      { order: 8, key: 'assessment', label: 'Assessment', fieldType: 'textarea', dataType: 'string' },
      { order: 9, key: 'plan', label: 'Plan', fieldType: 'textarea', dataType: 'string' },
      { order: 10, key: 'disposition', label: 'Disposition', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Discharge home', value: 'home' }, { label: 'Admit', value: 'admit' }, { label: 'Observation', value: 'obs' }, { label: 'Transfer', value: 'transfer' }] },
    ],
  },

  // ============ CLINICAL: CONSULTATION NOTE ============
  {
    name: 'Consultation Note',
    type: 'clinical', category: 'consult', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'reason', label: 'Reason for Consultation', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'history', label: 'History', fieldType: 'textarea', dataType: 'string' },
      { order: 3, key: 'exam', label: 'Examination', fieldType: 'textarea', dataType: 'string' },
      { order: 4, key: 'impression', label: 'Impression / Assessment', fieldType: 'textarea', dataType: 'string' },
      { order: 5, key: 'recommendations', label: 'Recommendations', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ CLINICAL: HISTORY & PHYSICAL ============
  {
    name: 'History & Physical',
    type: 'clinical', category: 'general', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'cc', label: 'Chief Complaint', fieldType: 'text', dataType: 'string' },
      { order: 2, key: 'hpi', label: 'History of Present Illness', fieldType: 'textarea', dataType: 'string' },
      { order: 3, key: 'pmh', label: 'Past Medical History', fieldType: 'textarea', dataType: 'string' },
      { order: 4, key: 'psh', label: 'Past Surgical History', fieldType: 'textarea', dataType: 'string' },
      { order: 5, key: 'meds', label: 'Medications', fieldType: 'textarea', dataType: 'string' },
      { order: 6, key: 'allergies', label: 'Allergies', fieldType: 'textarea', dataType: 'string' },
      { order: 7, key: 'social', label: 'Social History', fieldType: 'textarea', dataType: 'string' },
      { order: 8, key: 'family', label: 'Family History', fieldType: 'textarea', dataType: 'string' },
      { order: 9, key: 'ros', label: 'Review of Systems', fieldType: 'textarea', dataType: 'string' },
      { order: 10, key: 'pe', label: 'Physical Examination', fieldType: 'textarea', dataType: 'string' },
      { order: 11, key: 'assessment', label: 'Assessment & Plan', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ CLINICAL: OPERATIVE REPORT ============
  {
    name: 'Operative Report',
    type: 'clinical', category: 'operative', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'preop_dx', label: 'Preoperative Diagnosis', fieldType: 'text', dataType: 'string' },
      { order: 2, key: 'postop_dx', label: 'Postoperative Diagnosis', fieldType: 'text', dataType: 'string' },
      { order: 3, key: 'procedure', label: 'Procedure Performed', fieldType: 'text', dataType: 'string' },
      { order: 4, key: 'surgeon', label: 'Surgeon', fieldType: 'text', dataType: 'string' },
      { order: 5, key: 'anesthesia', label: 'Anesthesia', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'General', value: 'general' }, { label: 'Spinal', value: 'spinal' }, { label: 'Epidural', value: 'epidural' }, { label: 'Local', value: 'local' }, { label: 'MAC', value: 'mac' }] },
      { order: 6, key: 'findings', label: 'Operative Findings', fieldType: 'textarea', dataType: 'string' },
      { order: 7, key: 'description', label: 'Description of Procedure', fieldType: 'textarea', dataType: 'string' },
      { order: 8, key: 'ebl', label: 'Estimated Blood Loss (mL)', fieldType: 'number', dataType: 'number', unit: 'mL' },
      { order: 9, key: 'complications', label: 'Complications', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ CLINICAL: PROGRESS NOTE ============
  {
    name: 'Progress Note',
    type: 'clinical', category: 'progress', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'subjective', label: 'Subjective', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'objective', label: 'Objective (incl. vitals)', fieldType: 'textarea', dataType: 'string' },
      { order: 3, key: 'assessment', label: 'Assessment', fieldType: 'textarea', dataType: 'string' },
      { order: 4, key: 'plan', label: 'Plan', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ CLINICAL: PSYCHIATRIC EVALUATION ============
  {
    name: 'Psychiatric Evaluation',
    type: 'clinical', category: 'psychiatry', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'mood', label: 'Mood', fieldType: 'text', dataType: 'string' },
      { order: 2, key: 'affect', label: 'Affect', fieldType: 'text', dataType: 'string' },
      { order: 3, key: 'thought_content', label: 'Thought Content', fieldType: 'textarea', dataType: 'string' },
      { order: 4, key: 'cognition', label: 'Cognition / Insight / Judgment', fieldType: 'textarea', dataType: 'string' },
      { order: 5, key: 'risk_si', label: 'Suicidal Ideation?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Passive', value: 'passive' }, { label: 'Active', value: 'active' }], alwaysShowNote: 'Active ideation requires immediate safety assessment.' },
      { order: 6, key: 'risk_hi', label: 'Homicidal Ideation?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Present', value: 'present' }] },
      { order: 7, key: 'diagnosis', label: 'Psychiatric Diagnosis (DSM-5)', fieldType: 'textarea', dataType: 'string' },
      { order: 8, key: 'plan', label: 'Treatment Plan', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ CLINICAL: MEDICATION RECONCILIATION ============
  {
    name: 'Medication Reconciliation',
    type: 'clinical', category: 'medication', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'medication', label: 'Medication', fieldType: 'text', dataType: 'string' },
      { order: 2, key: 'dose', label: 'Dose', fieldType: 'text', dataType: 'string' },
      { order: 3, key: 'frequency', label: 'Frequency', fieldType: 'text', dataType: 'string' },
      { order: 4, key: 'indication', label: 'Indication', fieldType: 'text', dataType: 'string' },
      { order: 5, key: 'adherence', label: 'Adherence (%)', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(80, 100)], belowRangeNote: 'Poor adherence — counsel patient.' },
      { order: 6, key: 'action', label: 'Reconciliation Action', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Continue', value: 'continue' }, { label: 'Discontinue', value: 'discontinue' }, { label: 'Change dose', value: 'change_dose' }, { label: 'Hold', value: 'hold' }] },
      { order: 7, key: 'notes', label: 'Notes / Adverse Reactions', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ CLINICAL: OCCUPATIONAL HEALTH ASSESSMENT ============
  {
    name: 'Occupational Health Assessment',
    type: 'clinical', category: 'occupational', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'job', label: 'Job Position', fieldType: 'text', dataType: 'string' },
      { order: 2, key: 'exposure_years', label: 'Years of Exposure', fieldType: 'number', dataType: 'number', unit: 'years' },
      { order: 3, key: 'smoking', label: 'Smoking', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No', value: 'no' }, { label: 'Yes', value: 'yes' }] },
      { order: 4, key: 'pain_location', label: 'Pain Location', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Shoulder', value: 'shoulder' }, { label: 'Elbow', value: 'elbow' }, { label: 'Wrist', value: 'wrist' }, { label: 'Knee', value: 'knee' }, { label: 'Lower back', value: 'lower_back' }, { label: 'Neck', value: 'neck' }] },
      { order: 5, key: 'pain_intensity', label: 'Pain Intensity (0-10)', fieldType: 'number', dataType: 'number', rangeSets: [range(0, 3)], aboveRangeNote: 'Significant pain — consider ergonomic review.' },
      { order: 6, key: 'cough', label: 'Cough', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No', value: 'no' }, { label: 'Yes', value: 'yes' }] },
      { order: 7, key: 'dyspnea', label: 'Dyspnea', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No', value: 'no' }, { label: 'Yes', value: 'yes' }] },
      { order: 8, key: 'fev1', label: 'FEV1 (% predicted)', fieldType: 'number', dataType: 'number', unit: '%', rangeSets: [range(80, 120)], belowRangeNote: 'Obstructive pattern — spirometry review.' },
      { order: 9, key: 'crp', label: 'CRP', fieldType: 'number', dataType: 'number', unit: 'mg/L', rangeSets: [range(0, 5)], aboveRangeNote: 'Inflammation.' },
      { order: 10, key: 'handling', label: 'Manual Handling Exposure', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No', value: 'no' }, { label: 'Yes', value: 'yes' }] },
      { order: 11, key: 'dust', label: 'Dust Exposure', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No', value: 'no' }, { label: 'Yes', value: 'yes' }] },
      { order: 12, key: 'vibration', label: 'Vibration Exposure', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No', value: 'no' }, { label: 'Yes', value: 'yes' }] },
      { order: 13, key: 'consult_note', label: 'Consultation Note', fieldType: 'textarea', dataType: 'string' },
      { order: 14, key: 'diagnosis', label: 'Principal Diagnosis', fieldType: 'text', dataType: 'string', alwaysShowNote: 'e.g. probable asthma, probable COPD, chronic cough, shoulder MSD, mechanical low-back pain, tendinitis.' },
    ],
  },

  // ============ CLINICAL: ANTENATAL / OBSTETRIC ASSESSMENT ============
  {
    name: 'Antenatal Assessment',
    type: 'clinical', category: 'obstetrics', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'lmp', label: 'Last Menstrual Period (LMP)', fieldType: 'date', dataType: 'date' },
      { order: 2, key: 'edd', label: 'Estimated Due Date (EDD)', fieldType: 'date', dataType: 'date' },
      { order: 3, key: 'gravida', label: 'Gravida', fieldType: 'number', dataType: 'number' },
      { order: 4, key: 'para', label: 'Para', fieldType: 'number', dataType: 'number' },
      { order: 5, key: 'fundal_height', label: 'Fundal Height', fieldType: 'number', dataType: 'number', unit: 'cm' },
      { order: 6, key: 'fetal_hr', label: 'Fetal Heart Rate', fieldType: 'number', dataType: 'number', unit: 'bpm', rangeSets: [range(110, 160)], belowRangeNote: 'Fetal bradycardia — assess.', aboveRangeNote: 'Fetal tachycardia — assess.' },
      { order: 7, key: 'bp', label: 'Blood Pressure', fieldType: 'text', dataType: 'string', alwaysShowNote: '≥140/90 suggests gestational hypertension / pre-eclampsia.' },
      { order: 8, key: 'urine_protein', label: 'Urine Protein', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Negative', value: 'negative' }, { label: 'Trace', value: 'trace' }, { label: 'Positive', value: 'positive' }] },
      { order: 9, key: 'glucose', label: 'Urine/Blood Glucose', fieldType: 'number', dataType: 'number', unit: 'mg/dL', rangeSets: [range(70, 140)], aboveRangeNote: 'Screen for gestational diabetes.' },
      { order: 10, key: 'edema', label: 'Edema', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Mild', value: 'mild' }, { label: 'Significant', value: 'significant' }] },
      { order: 11, key: 'presentation', label: 'Fetal Presentation', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Cephalic', value: 'cephalic' }, { label: 'Breech', value: 'breech' }, { label: 'Transverse', value: 'transverse' }] },
      { order: 12, key: 'movements', label: 'Fetal Movements', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Normal', value: 'normal' }, { label: 'Reduced', value: 'reduced' }, { label: 'Absent', value: 'absent' }] },
    ],
  },

  // ============ RADIOLOGY: CT HEAD ============
  {
    name: 'CT Head',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'technique', label: 'Technique', fieldType: 'text', dataType: 'string', alwaysShowNote: 'Non-contrast / contrast-enhanced, axial slices.' },
      { order: 3, key: 'hemorrhage', label: 'Intracranial Hemorrhage?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Epidural', value: 'epidural' }, { label: 'Subdural', value: 'subdural' }, { label: 'Subarachnoid', value: 'sah' }, { label: 'Intraparenchymal', value: 'iph' }] },
      { order: 4, key: 'midline_shift', label: 'Midline Shift?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Present', value: 'present' }], alwaysShowNote: 'Midline shift >5mm is a neurosurgical emergency.' },
      { order: 5, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Describe brain parenchyma, ventricles, cisterns, bone.' },
      { order: 6, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: CT CHEST ============
  {
    name: 'CT Chest',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'technique', label: 'Technique', fieldType: 'text', dataType: 'string', alwaysShowNote: 'e.g. CT pulmonary angiogram, HRCT, contrast-enhanced.' },
      { order: 3, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Lungs, airways, pleura, mediastinum, lymph nodes, vessels, bones.' },
      { order: 4, key: 'pe', label: 'Pulmonary Embolism?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No PE', value: 'none' }, { label: 'Segmental', value: 'segmental' }, { label: 'Central', value: 'central' }] },
      { order: 5, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: CT ABDOMEN & PELVIS ============
  {
    name: 'CT Abdomen & Pelvis',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'technique', label: 'Technique', fieldType: 'text', dataType: 'string', alwaysShowNote: 'Contrast phases (arterial / portal venous / delayed).' },
      { order: 3, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Liver, gallbladder, pancreas, spleen, adrenals, kidneys, bowel, aorta, pelvis.' },
      { order: 4, key: 'free_fluid', label: 'Free Fluid?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Present', value: 'present' }] },
      { order: 5, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: CHEST X-RAY ============
  {
    name: 'Chest X-Ray (CXR)',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'view', label: 'View', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'PA', value: 'pa' }, { label: 'AP', value: 'ap' }, { label: 'Lateral', value: 'lateral' }, { label: 'PA & Lateral', value: 'pa_lat' }] },
      { order: 3, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Heart size, lungs, pleura, mediastinum, bones, tubes/lines.' },
      { order: 4, key: 'cardio', label: 'Cardiomegaly?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Normal', value: 'normal' }, { label: 'Enlarged', value: 'enlarged' }] },
      { order: 5, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: BREAST MRI ============
  {
    name: 'Breast MRI',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'e.g. high-risk screening, extent of disease.' },
      { order: 2, key: 'technique', label: 'Technique', fieldType: 'text', dataType: 'string', alwaysShowNote: 'Dynamic contrast-enhanced, pre/post gadolinium.' },
      { order: 3, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Describe enhancing masses, non-mass enhancement, background parenchymal enhancement.' },
      { order: 4, key: 'birads', label: 'BI-RADS Category', fieldType: 'dropdown', dataType: 'string', options: [{ label: '0 - Incomplete', value: '0' }, { label: '1 - Negative', value: '1' }, { label: '2 - Benign', value: '2' }, { label: '3 - Probably benign', value: '3' }, { label: '4 - Suspicious', value: '4' }, { label: '5 - Highly suggestive', value: '5' }, { label: '6 - Known biopsy-proven', value: '6' }] },
      { order: 5, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: EXTREMITY X-RAY ============
  {
    name: 'Extremity X-Ray',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'e.g. trauma, pain, deformity.' },
      { order: 2, key: 'region', label: 'Region', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Hand', value: 'hand' }, { label: 'Wrist', value: 'wrist' }, { label: 'Elbow', value: 'elbow' }, { label: 'Shoulder', value: 'shoulder' }, { label: 'Hip', value: 'hip' }, { label: 'Knee', value: 'knee' }, { label: 'Ankle', value: 'ankle' }, { label: 'Foot', value: 'foot' }] },
      { order: 3, key: 'views', label: 'Views', fieldType: 'text', dataType: 'string' },
      { order: 4, key: 'fracture', label: 'Fracture?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'No fracture', value: 'none' }, { label: 'Non-displaced', value: 'non_displaced' }, { label: 'Displaced', value: 'displaced' }, { label: 'Comminuted', value: 'comminuted' }] },
      { order: 5, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Alignment, joint spaces, soft tissues, bone density.' },
      { order: 6, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: ULTRASOUND ============
  {
    name: 'Ultrasound (General / Abdomen)',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'region', label: 'Region', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'Abdomen', value: 'abdomen' }, { label: 'Pelvis', value: 'pelvis' }, { label: 'Thyroid', value: 'thyroid' }, { label: 'Carotid', value: 'carotid' }, { label: 'Obstetric', value: 'obstetric' }, { label: 'Breast', value: 'breast' }, { label: 'Neck / Soft tissue', value: 'neck' }] },
      { order: 3, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Organ size, echotexture, masses, fluid collections, Doppler flow.' },
      { order: 4, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: MRI BRAIN ============
  {
    name: 'MRI Brain',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'technique', label: 'Technique', fieldType: 'text', dataType: 'string', alwaysShowNote: 'Multiplanar, T1/T2/FLAIR/DWI, ± contrast.' },
      { order: 3, key: 'stroke', label: 'Acute Infarct (DWI)?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Acute', value: 'acute' }, { label: 'Chronic', value: 'chronic' }] },
      { order: 4, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Parenchyma, ventricles, sulci, midline, meninges, bone.' },
      { order: 5, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

  // ============ RADIOLOGY: PET / NUCLEAR SCAN ============
  {
    name: 'PET / Nuclear Medicine Scan',
    type: 'clinical', category: 'radiology', headerType: 'clinical_report',
    fields: [
      { order: 1, key: 'indication', label: 'Clinical Indication', fieldType: 'textarea', dataType: 'string' },
      { order: 2, key: 'tracer', label: 'Radiotracer', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'FDG (PET)', value: 'fdg' }, { label: 'Tc-99m MDP (Bone scan)', value: 'mdp' }, { label: 'Myoview/Sestamibi', value: 'myoview' }, { label: 'I-131', value: 'i131' }] },
      { order: 3, key: 'uptake', label: 'Abnormal Uptake?', fieldType: 'dropdown', dataType: 'string', options: [{ label: 'None', value: 'none' }, { label: 'Focal', value: 'focal' }, { label: 'Diffuse', value: 'diffuse' }, { label: 'Multiple', value: 'multiple' }] },
      { order: 4, key: 'findings', label: 'Findings', fieldType: 'textarea', dataType: 'string', alwaysShowNote: 'Describe distribution and intensity of tracer uptake.' },
      { order: 5, key: 'impression', label: 'Impression', fieldType: 'textarea', dataType: 'string' },
    ],
  },

];

export async function seedDynamicForms(): Promise<void> {
  try {
    for (const seed of LAB_FORM_SEEDS) {
      const existing = await DynamicFormTemplate.findOne({ name: seed.name }).lean();
      if (!existing) {
        await DynamicFormTemplate.create({
          organizationId: null,
          name: seed.name,
          type: seed.type,
          category: seed.category,
          headerType: seed.headerType,
          fields: seed.fields,
          isArchived: false,
        });
      }
    }
    console.log(`[seed] Dynamic forms ready (${LAB_FORM_SEEDS.length} presets checked)`);
  } catch (err) {
    console.warn('[seed] Dynamic form seeding skipped:', err instanceof Error ? err.message : err);
  }
}





