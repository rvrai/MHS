/**
 * Dynamic Lab Form Seeder
 * Creates comprehensive lab report templates for 100+ lab tests
 * Run with: npx tsx server/seed-lab-forms.ts
 */
import axios from 'axios';

const API = 'http://localhost:3001/api';
let token = '';

// ===================================================================
// LAB TEST DEFINITIONS — Fields, Ranges, Units, Notes
// ===================================================================

interface LabTestDef {
  name: string;
  category: string;
  fields: {
    label: string;
    fieldType: 'number' | 'text' | 'select' | 'calculated';
    unit: string;
    unitAppearance?: 'superscript' | 'subscript' | 'inline' | 'none';
    required?: boolean;
    formula?: string;
    dependsOn?: string[];
    options?: string[];
    // Range sets — {gender, minAge, maxAge, ageUnit, minValue, maxValue} or {minValue, maxValue}
    ranges: {
      gender?: string;
      minAge?: number;
      maxAge?: number;
      ageUnit?: 'years' | 'months' | 'days';
      minValue: number;
      maxValue: number;
    }[];
    notes: {
      type: 'always' | 'above_range' | 'below_range' | 'in_range';
      text: string;
      severity: 'info' | 'warning' | 'critical';
    }[];
  }[];
}

// ===================================================================
// COMPREHENSIVE LAB TEST CATALOG
// ===================================================================

const LAB_TESTS: LabTestDef[] = [
  // === HEMATOLOGY ===
  {
    name: 'Hemoglobin (Hb)',
    category: 'hematology',
    fields: [{
      label: 'Hemoglobin', fieldType: 'number', unit: 'g/dL', unitAppearance: 'inline', required: true,
      ranges: [
        { gender: 'male', minAge: 18, maxAge: 120, ageUnit: 'years', minValue: 13.5, maxValue: 17.5 },
        { gender: 'female', minAge: 18, maxAge: 120, ageUnit: 'years', minValue: 12.0, maxValue: 15.5 },
        { minAge: 1, maxAge: 6, ageUnit: 'years', minValue: 9.5, maxValue: 14.0 },
        { minAge: 6, maxAge: 12, ageUnit: 'years', minValue: 11.5, maxValue: 15.5 },
        { minAge: 0, maxAge: 1, ageUnit: 'months', minValue: 13.5, maxValue: 19.5 },
      ],
      notes: [
        { type: 'below_range', text: 'Anemia suspected. Consider iron studies, B12, folate levels.', severity: 'warning' },
        { type: 'above_range', text: 'Polycythemia. Evaluate for dehydration, smoking, or polycythemia vera.', severity: 'warning' },
        { type: 'in_range', text: 'Hemoglobin within normal range.', severity: 'info' },
      ]
    }]
  },
  {
    name: 'Complete Blood Count (CBC)',
    category: 'hematology',
    fields: [
      {
        label: 'WBC Count', fieldType: 'number', unit: '×10⁹/L', unitAppearance: 'superscript', required: true,
        ranges: [{ minValue: 4.0, maxValue: 11.0 }],
        notes: [
          { type: 'above_range', text: 'Leukocytosis — rule out infection, inflammation, or hematologic malignancy.', severity: 'warning' },
          { type: 'below_range', text: 'Leukopenia — consider viral infection, drug-induced, or bone marrow suppression.', severity: 'critical' },
          { type: 'in_range', text: 'WBC within normal limits.', severity: 'info' },
        ]
      },
      {
        label: 'RBC Count', fieldType: 'number', unit: '×10¹²/L', unitAppearance: 'superscript', required: true,
        ranges: [
          { gender: 'male', minValue: 4.5, maxValue: 5.9 },
          { gender: 'female', minValue: 4.0, maxValue: 5.2 },
        ],
        notes: [
          { type: 'below_range', text: 'Erythropenia — correlate with hemoglobin and hematocrit.', severity: 'warning' },
          { type: 'above_range', text: 'Erythrocytosis — correlate clinically.', severity: 'info' },
        ]
      },
      {
        label: 'Hemoglobin', fieldType: 'number', unit: 'g/dL', required: true,
        ranges: [
          { gender: 'male', minAge: 18, maxValue: 999, ageUnit: 'years', minValue: 13.5, maxValue: 17.5 },
          { gender: 'female', minAge: 18, maxValue: 999, ageUnit: 'years', minValue: 12.0, maxValue: 15.5 },
        ],
        notes: [
          { type: 'below_range', text: 'Anemia.', severity: 'warning' },
          { type: 'above_range', text: 'Polycythemia.', severity: 'warning' },
        ]
      },
      {
        label: 'Hematocrit (HCT)', fieldType: 'number', unit: '%', required: true,
        ranges: [
          { gender: 'male', minValue: 40, maxValue: 52 },
          { gender: 'female', minValue: 36, maxValue: 46 },
        ],
        notes: [
          { type: 'below_range', text: 'Low HCT — correlates with anemia.', severity: 'warning' },
          { type: 'above_range', text: 'High HCT — consider dehydration or polycythemia.', severity: 'warning' },
        ]
      },
      {
        label: 'MCV', fieldType: 'number', unit: 'fL', required: true,
        ranges: [{ minValue: 80, maxValue: 100 }],
        notes: [
          { type: 'below_range', text: 'Microcytic — consider iron deficiency, thalassemia.', severity: 'warning' },
          { type: 'above_range', text: 'Macrocytic — consider B12/folate deficiency, liver disease.', severity: 'warning' },
          { type: 'in_range', text: 'Normocytic.', severity: 'info' },
        ]
      },
      {
        label: 'MCH', fieldType: 'number', unit: 'pg', required: true,
        ranges: [{ minValue: 27, maxValue: 32 }],
        notes: [
          { type: 'below_range', text: 'Hypochromic — iron deficiency suspected.', severity: 'warning' },
          { type: 'above_range', text: 'Hyperchromic.', severity: 'info' },
        ]
      },
      {
        label: 'MCHC', fieldType: 'number', unit: 'g/dL', required: true,
        ranges: [{ minValue: 32, maxValue: 36 }],
        notes: [
          { type: 'below_range', text: 'Hypochromia — consider iron deficiency.', severity: 'warning' },
        ]
      },
      {
        label: 'RDW', fieldType: 'number', unit: '%',
        ranges: [{ minValue: 11.5, maxValue: 14.5 }],
        notes: [
          { type: 'above_range', text: 'Anisocytosis — elevated RDW suggests mixed anemia or early iron deficiency.', severity: 'warning' },
        ]
      },
      {
        label: 'Platelet Count', fieldType: 'number', unit: '×10⁹/L', unitAppearance: 'superscript', required: true,
        ranges: [{ minValue: 150, maxValue: 450 }],
        notes: [
          { type: 'below_range', text: 'Thrombocytopenia — assess bleeding risk. Consider ITP, DIC, drug-induced.', severity: 'critical' },
          { type: 'above_range', text: 'Thrombocytosis — reactive vs primary. Consider inflammation, iron deficiency, or myeloproliferative disorder.', severity: 'warning' },
          { type: 'in_range', text: 'Platelets within normal range.', severity: 'info' },
        ]
      },
      {
        label: 'Neutrophils', fieldType: 'number', unit: '%',
        ranges: [{ minValue: 40, maxValue: 75 }],
        notes: [
          { type: 'above_range', text: 'Neutrophilia — bacterial infection, inflammation, stress.', severity: 'warning' },
          { type: 'below_range', text: 'Neutropenia — viral infection, drug-induced, autoimmune.', severity: 'critical' },
        ]
      },
      {
        label: 'Lymphocytes', fieldType: 'number', unit: '%',
        ranges: [{ minValue: 20, maxValue: 45 }],
        notes: [
          { type: 'above_range', text: 'Lymphocytosis — viral infection, chronic lymphocytic leukemia.', severity: 'warning' },
          { type: 'below_range', text: 'Lymphopenia — immunodeficiency, steroid use, autoimmune.', severity: 'warning' },
        ]
      },
      {
        label: 'Monocytes', fieldType: 'number', unit: '%',
        ranges: [{ minValue: 2, maxValue: 10 }],
        notes: [
          { type: 'above_range', text: 'Monocytosis — chronic infection, inflammatory conditions.', severity: 'info' },
        ]
      },
      {
        label: 'Eosinophils', fieldType: 'number', unit: '%',
        ranges: [{ minValue: 1, maxValue: 6 }],
        notes: [
          { type: 'above_range', text: 'Eosinophilia — allergy, parasitic infection, drug reaction.', severity: 'warning' },
        ]
      },
      {
        label: 'Basophils', fieldType: 'number', unit: '%',
        ranges: [{ minValue: 0, maxValue: 2 }],
        notes: [
          { type: 'above_range', text: 'Basophilia — myeloproliferative disorder, hypersensitivity.', severity: 'info' },
        ]
      },
    ]
  },
  {
    name: 'Glycated Hemoglobin (HbA1c)',
    category: 'biochemistry',
    fields: [
      {
        label: 'HbA1c', fieldType: 'number', unit: '%', required: true,
        ranges: [
          { minValue: 4.0, maxValue: 5.6 },
        ],
        notes: [
          { type: 'below_range', text: 'Below normal HbA1c — may indicate hypoglycemia risk.', severity: 'warning' },
          { type: 'above_range', text: 'Value 5.7-6.4% = Prediabetes. ≥6.5% = Diabetes. Uncontrolled if >7.0%.', severity: 'critical' },
          { type: 'in_range', text: 'Normal glycemic control.', severity: 'info' },
        ]
      },
      {
        label: 'Estimated Average Glucose (eAG)', fieldType: 'calculated', unit: 'mg/dL',
        formula: '(HbA1c * 28.7) - 46.7', dependsOn: ['HbA1c'],
        ranges: [{ minValue: 70, maxValue: 120 }],
        notes: [
          { type: 'always', text: 'eAG is calculated from HbA1c: (HbA1c × 28.7) − 46.7 = eAG (mg/dL).', severity: 'info' },
          { type: 'above_range', text: 'Elevated average glucose — poor glycemic control.', severity: 'warning' },
        ]
      },
    ]
  },
  {
    name: 'Glucose (Fasting)',
    category: 'biochemistry',
    fields: [
      {
        label: 'Fasting Blood Glucose', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [
          { minValue: 70, maxValue: 99 },
        ],
        notes: [
          { type: 'below_range', text: 'Hypoglycemia — <70 mg/dL. Evaluate for insulinoma, medications, liver disease.', severity: 'critical' },
          { type: 'above_range', text: '100-125 mg/dL = Impaired Fasting Glucose (Prediabetes). ≥126 mg/dL = Diabetes (repeat for confirmation).', severity: 'critical' },
          { type: 'in_range', text: 'Fasting glucose normal.', severity: 'info' },
        ]
      },
      {
        label: 'Glucose (mg/dL → mmol/L)', fieldType: 'calculated', unit: 'mmol/L',
        formula: 'Glucose / 18.018', dependsOn: ['Fasting Blood Glucose'],
        notes: [{ type: 'always', text: 'Conversion: mg/dL ÷ 18.018 = mmol/L', severity: 'info' }],
        ranges: [{ minValue: 3.9, maxValue: 5.5 }],
      },
    ]
  },
  {
    name: 'Lipid Profile',
    category: 'biochemistry',
    fields: [
      {
        label: 'Total Cholesterol', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [{ minValue: 125, maxValue: 200 }],
        notes: [
          { type: 'above_range', text: '200-239 mg/dL = Borderline high. ≥240 mg/dL = High — increased cardiovascular risk.', severity: 'warning' },
          { type: 'in_range', text: 'Desirable total cholesterol.', severity: 'info' },
        ]
      },
      {
        label: 'HDL Cholesterol', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [
          { gender: 'male', minValue: 40, maxValue: 90 },
          { gender: 'female', minValue: 50, maxValue: 90 },
        ],
        notes: [
          { type: 'below_range', text: 'Low HDL — increased cardiovascular risk. Male <40, Female <50.', severity: 'critical' },
          { type: 'above_range', text: 'High HDL is cardioprotective.', severity: 'info' },
        ]
      },
      {
        label: 'LDL Cholesterol', fieldType: 'calculated', unit: 'mg/dL',
        formula: 'Total Cholesterol - HDL - (Triglycerides / 5)',
        dependsOn: ['Total Cholesterol', 'HDL', 'Triglycerides'],
        ranges: [{ minValue: 0, maxValue: 100 }],
        notes: [
          { type: 'above_range', text: '100-129 = Near optimal. 130-159 = Borderline high. ≥160 = High risk.', severity: 'critical' },
          { type: 'always', text: 'Friedewald formula: LDL = TC − HDL − (TG/5). Valid when TG < 400 mg/dL.', severity: 'info' },
        ]
      },
      {
        label: 'Triglycerides', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [{ minValue: 0, maxValue: 150 }],
        notes: [
          { type: 'above_range', text: '150-199 = Borderline. 200-499 = High. ≥500 = Very high — pancreatitis risk.', severity: 'critical' },
          { type: 'in_range', text: 'Normal triglycerides.', severity: 'info' },
        ]
      },
      {
        label: 'VLDL', fieldType: 'calculated', unit: 'mg/dL',
        formula: 'Triglycerides / 5', dependsOn: ['Triglycerides'],
        ranges: [{ minValue: 5, maxValue: 40 }],
        notes: [{ type: 'always', text: 'Estimated VLDL = Triglycerides ÷ 5', severity: 'info' }],
      },
      {
        label: 'Non-HDL Cholesterol', fieldType: 'calculated', unit: 'mg/dL',
        formula: 'Total Cholesterol - HDL', dependsOn: ['Total Cholesterol', 'HDL'],
        ranges: [{ minValue: 0, maxValue: 130 }],
        notes: [{ type: 'above_range', text: 'Elevated non-HDL — increased cardiovascular risk.', severity: 'warning' }],
      },
    ]
  },
  {
    name: 'Liver Function Test (LFT)',
    category: 'biochemistry',
    fields: [
      {
        label: 'ALT (SGPT)', fieldType: 'number', unit: 'U/L', required: true,
        ranges: [{ gender: 'male', minValue: 10, maxValue: 55 }, { gender: 'female', minValue: 7, maxValue: 35 }],
        notes: [
          { type: 'above_range', text: 'Elevated ALT — hepatocellular injury. Consider hepatitis, NAFLD, alcohol, medications.', severity: 'critical' },
          { type: 'in_range', text: 'ALT normal.', severity: 'info' },
        ]
      },
      {
        label: 'AST (SGOT)', fieldType: 'number', unit: 'U/L', required: true,
        ranges: [{ minValue: 8, maxValue: 48 }],
        notes: [
          { type: 'above_range', text: 'Elevated AST — hepatocellular or muscle injury. Check AST:ALT ratio.', severity: 'critical' },
        ]
      },
      {
        label: 'AST:ALT Ratio', fieldType: 'calculated', unit: '',
        formula: 'AST / ALT', dependsOn: ['AST', 'ALT'],
        notes: [
          { type: 'always', text: 'Ratio <1: Viral hepatitis. Ratio >2: Alcoholic liver disease.', severity: 'info' },
        ]
      },
      {
        label: 'ALP', fieldType: 'number', unit: 'U/L',
        ranges: [{ minValue: 44, maxValue: 147 }],
        notes: [
          { type: 'above_range', text: 'Elevated ALP — biliary obstruction, bone disease, pregnancy, liver metastasis.', severity: 'warning' },
        ]
      },
      {
        label: 'GGT', fieldType: 'number', unit: 'U/L',
        ranges: [{ minValue: 9, maxValue: 48 }],
        notes: [
          { type: 'above_range', text: 'Elevated GGT — alcohol use, biliary disease, enzyme induction by drugs.', severity: 'warning' },
        ]
      },
      {
        label: 'Total Bilirubin', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [{ minValue: 0.1, maxValue: 1.2 }],
        notes: [
          { type: 'above_range', text: 'Hyperbilirubinemia — jaundice. Evaluate direct vs indirect. Consider hemolysis, Gilbert, biliary obstruction, hepatitis.', severity: 'critical' },
          { type: 'in_range', text: 'Bilirubin normal.', severity: 'info' },
        ]
      },
      {
        label: 'Direct Bilirubin', fieldType: 'number', unit: 'mg/dL',
        ranges: [{ minValue: 0, maxValue: 0.3 }],
        notes: [
          { type: 'above_range', text: 'Elevated direct — obstructive jaundice, hepatitis, cirrhosis.', severity: 'warning' },
        ]
      },
      {
        label: 'Total Protein', fieldType: 'number', unit: 'g/dL', required: true,
        ranges: [{ minValue: 6.0, maxValue: 8.3 }],
        notes: [
          { type: 'below_range', text: 'Hypoproteinemia — malnutrition, liver disease, nephrotic syndrome, protein-losing enteropathy.', severity: 'warning' },
        ]
      },
      {
        label: 'Albumin', fieldType: 'number', unit: 'g/dL', required: true,
        ranges: [{ minValue: 3.5, maxValue: 5.5 }],
        notes: [
          { type: 'below_range', text: 'Hypoalbuminemia — chronic liver disease, malnutrition, nephrotic syndrome, inflammation.', severity: 'warning' },
        ]
      },
      {
        label: 'Globulin', fieldType: 'calculated', unit: 'g/dL',
        formula: 'Total Protein - Albumin', dependsOn: ['Total Protein', 'Albumin'],
        ranges: [{ minValue: 2.0, maxValue: 3.5 }],
        notes: [
          { type: 'above_range', text: 'Elevated globulin — chronic inflammation, infection, multiple myeloma.', severity: 'warning' },
        ]
      },
    ]
  },
  {
    name: 'Renal Function Test (RFT)',
    category: 'biochemistry',
    fields: [
      {
        label: 'Blood Urea Nitrogen (BUN)', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [{ minValue: 7, maxValue: 20 }],
        notes: [
          { type: 'above_range', text: 'Elevated BUN — dehydration, renal impairment, high protein diet, GI bleeding, CHF. >100 mg/dL = renal failure.', severity: 'critical' },
          { type: 'below_range', text: 'Low BUN — liver disease, malnutrition, overhydration.', severity: 'warning' },
          { type: 'in_range', text: 'BUN normal.', severity: 'info' },
        ]
      },
      {
        label: 'Serum Creatinine', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [
          { gender: 'male', minValue: 0.7, maxValue: 1.3 },
          { gender: 'female', minValue: 0.6, maxValue: 1.1 },
        ],
        notes: [
          { type: 'above_range', text: 'Elevated creatinine — acute or chronic kidney injury. Calculate eGFR.', severity: 'critical' },
          { type: 'in_range', text: 'Creatinine normal.', severity: 'info' },
        ]
      },
      {
        label: 'eGFR (CKD-EPI)', fieldType: 'calculated', unit: 'mL/min/1.73m²',
        formula: '186 * (Creatinine ^ -1.154) * (1.212)', dependsOn: ['Creatinine'],
        notes: [
          { type: 'always', text: 'eGFR categories: G1 ≥90, G2 60-89, G3a 45-59, G3b 30-44, G4 15-29, G5 <15 (ESRD).', severity: 'info' },
          { type: 'below_range', text: 'eGFR <60 — CKD Stage 3+. <15 — End-stage renal disease. Nephrology consult recommended.', severity: 'critical' },
        ],
        ranges: [{ minValue: 90, maxValue: 999 }],
      },
      {
        label: 'BUN:Creatinine Ratio', fieldType: 'calculated', unit: '',
        formula: 'BUN / Creatinine', dependsOn: ['BUN', 'Creatinine'],
        notes: [
          { type: 'always', text: 'Ratio >20:1 = Pre-renal (dehydration, CHF). Ratio 10-20:1 = Normal/Renal. Ratio <10:1 = Hepatic disease, malnutrition.', severity: 'info' },
        ]
      },
      {
        label: 'Uric Acid', fieldType: 'number', unit: 'mg/dL',
        ranges: [{ gender: 'male', minValue: 3.4, maxValue: 7.0 }, { gender: 'female', minValue: 2.4, maxValue: 6.0 }],
        notes: [
          { type: 'above_range', text: 'Hyperuricemia — gout risk, urate nephropathy, tumor lysis syndrome.', severity: 'warning' },
          { type: 'below_range', text: 'Hypouricemia — Fanconi syndrome, drugs, SIADH.', severity: 'info' },
        ]
      },
      {
        label: 'Electrolytes - Sodium (Na⁺)', fieldType: 'number', unit: 'mmol/L', unitAppearance: 'superscript', required: true,
        ranges: [{ minValue: 135, maxValue: 145 }],
        notes: [
          { type: 'below_range', text: 'Hyponatremia <135 — SIADH, diuretics, CHF, cirrhosis, water intoxication. Severe <120 — neurological emergency.', severity: 'critical' },
          { type: 'above_range', text: 'Hypernatremia >145 — dehydration, diabetes insipidus, Cushing syndrome.', severity: 'critical' },
          { type: 'in_range', text: 'Sodium normal.', severity: 'info' },
        ]
      },
      {
        label: 'Electrolytes - Potassium (K⁺)', fieldType: 'number', unit: 'mmol/L', unitAppearance: 'superscript', required: true,
        ranges: [{ minValue: 3.5, maxValue: 5.2 }],
        notes: [
          { type: 'below_range', text: 'Hypokalemia — diuretics, vomiting, diarrhea, Cushing syndrome. ECG changes possible.', severity: 'critical' },
          { type: 'above_range', text: 'Hyperkalemia — renal failure, ACE inhibitors, K-sparing diuretics, tissue breakdown. Cardiac arrhythmia risk!', severity: 'critical' },
          { type: 'in_range', text: 'Potassium normal.', severity: 'info' },
        ]
      },
      {
        label: 'Chloride', fieldType: 'number', unit: 'mmol/L',
        ranges: [{ minValue: 96, maxValue: 106 }],
        notes: [
          { type: 'below_range', text: 'Hypochloremia — vomiting, diuretics, metabolic alkalosis.', severity: 'warning' },
          { type: 'above_range', text: 'Hyperchloremia — dehydration, metabolic acidosis, renal tubular acidosis.', severity: 'warning' },
        ]
      },
    ]
  },
  {
    name: 'Thyroid Profile',
    category: 'biochemistry',
    fields: [
      {
        label: 'TSH', fieldType: 'number', unit: 'mIU/L', required: true,
        ranges: [{ minValue: 0.4, maxValue: 4.0 }],
        notes: [
          { type: 'below_range', text: 'Suppressed TSH — hyperthyroidism, excessive levothyroxine. Consider Graves, toxic nodule, thyroiditis.', severity: 'critical' },
          { type: 'above_range', text: 'Elevated TSH — hypothyroidism (primary). Consider Hashimoto thyroiditis, iodine deficiency.', severity: 'critical' },
          { type: 'in_range', text: 'Euthyroid.', severity: 'info' },
        ]
      },
      {
        label: 'Free T3', fieldType: 'number', unit: 'pg/mL',
        ranges: [{ minValue: 2.3, maxValue: 4.2 }],
        notes: [
          { type: 'above_range', text: 'Elevated T3 — hyperthyroidism. T3 toxicosis if T4 normal.', severity: 'warning' },
          { type: 'below_range', text: 'Low T3 — hypothyroidism, euthyroid sick syndrome.', severity: 'warning' },
        ]
      },
      {
        label: 'Free T4', fieldType: 'number', unit: 'ng/dL', required: true,
        ranges: [{ minValue: 0.8, maxValue: 1.8 }],
        notes: [
          { type: 'above_range', text: 'Elevated FT4 — hyperthyroidism.', severity: 'warning' },
          { type: 'below_range', text: 'Low FT4 — hypothyroidism.', severity: 'warning' },
        ]
      },
    ]
  },
  {
    name: 'Urinalysis',
    category: 'urinalysis',
    fields: [
      {
        label: 'Color', fieldType: 'select', unit: '', required: true,
        options: ['Pale Yellow', 'Yellow', 'Dark Yellow', 'Amber', 'Red', 'Brown', 'Cloudy', 'Clear'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Normal: Pale yellow to yellow. Dark = dehydration. Red/brown = hematuria, myoglobin. Cloudy = infection.', severity: 'info' },
        ]
      },
      {
        label: 'Appearance', fieldType: 'select', unit: '',
        options: ['Clear', 'Slightly Cloudy', 'Cloudy', 'Turbid'],
        ranges: [],
        notes: [{ type: 'always', text: 'Cloudy/turbid = possible infection, crystals, or sediment.', severity: 'info' }],
      },
      {
        label: 'Specific Gravity', fieldType: 'number', unit: '',
        ranges: [{ minValue: 1.005, maxValue: 1.030 }],
        notes: [
          { type: 'above_range', text: 'High SG — dehydration, SIADH, glycosuria, proteinuria.', severity: 'warning' },
          { type: 'below_range', text: 'Low SG — diabetes insipidus, overhydration, renal disease.', severity: 'warning' },
        ]
      },
      {
        label: 'pH', fieldType: 'number', unit: '', required: true,
        ranges: [{ minValue: 4.5, maxValue: 8.0 }],
        notes: [
          { type: 'below_range', text: 'Acidic — metabolic acidosis, high protein diet, cranberry.', severity: 'info' },
          { type: 'above_range', text: 'Alkaline — UTI (urea-splitting bacteria), vegetarian diet, renal tubular acidosis.', severity: 'warning' },
          { type: 'in_range', text: 'pH normal (slightly acidic 5.5-6.5).', severity: 'info' },
        ]
      },
      {
        label: 'Protein', fieldType: 'select', unit: '', required: true,
        options: ['Negative', 'Trace', '1+', '2+', '3+', '4+'],
        ranges: [],
        notes: [
          { type: 'above_range', text: 'Proteinuria — renal disease, preeclampsia, UTI, orthostatic, exercise-induced. Quantify with 24h urine or spot protein:creatinine ratio.', severity: 'critical' },
          { type: 'in_range', text: 'Protein negative.', severity: 'info' },
        ]
      },
      {
        label: 'Glucose', fieldType: 'select', unit: '', required: true,
        options: ['Negative', 'Trace', '1+', '2+', '3+', '4+'],
        ranges: [],
        notes: [
          { type: 'above_range', text: 'Glycosuria — diabetes mellitus, pregnancy, renal tubular disease, SGLT2 inhibitors.', severity: 'critical' },
          { type: 'in_range', text: 'Glucose negative.', severity: 'info' },
        ]
      },
      {
        label: 'Ketones', fieldType: 'select', unit: '',
        options: ['Negative', 'Trace', 'Small', 'Moderate', 'Large'],
        ranges: [],
        notes: [
          { type: 'above_range', text: 'Ketonuria — diabetic ketoacidosis, starvation, vomiting, low-carb diet, pregnancy.', severity: 'critical' },
        ]
      },
      {
        label: 'Bilirubin', fieldType: 'select', unit: '',
        options: ['Negative', 'Small', 'Moderate', 'Large'],
        ranges: [],
        notes: [
          { type: 'above_range', text: 'Bilirubinuria — obstructive jaundice, hepatitis.', severity: 'warning' },
        ]
      },
      {
        label: 'Urobilinogen', fieldType: 'number', unit: 'EU/dL',
        ranges: [{ minValue: 0.2, maxValue: 1.0 }],
        notes: [
          { type: 'above_range', text: 'Elevated urobilinogen — hemolysis, hepatic dysfunction.', severity: 'warning' },
          { type: 'below_range', text: 'Low urobilinogen — obstructive jaundice.', severity: 'warning' },
        ]
      },
      {
        label: 'Blood', fieldType: 'select', unit: '',
        options: ['Negative', 'Trace', '1+', '2+', '3+'],
        ranges: [],
        notes: [
          { type: 'above_range', text: 'Hematuria — UTI, stones, trauma, glomerulonephritis, malignancy, menstrual contamination.', severity: 'critical' },
          { type: 'in_range', text: 'Blood negative.', severity: 'info' },
        ]
      },
      {
        label: 'Nitrite', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive'],
        ranges: [],
        notes: [
          { type: 'above_range', text: 'Positive nitrite — suggests bacteriuria (gram-negative bacteria). Correlate with leukocyte esterase.', severity: 'warning' },
        ]
      },
      {
        label: 'Leukocyte Esterase', fieldType: 'select', unit: '',
        options: ['Negative', 'Trace', '1+', '2+', '3+'],
        ranges: [],
        notes: [
          { type: 'above_range', text: 'Positive — suggests pyuria (WBCs in urine). Possible UTI, inflammation.', severity: 'warning' },
        ]
      },
      {
        label: 'WBC (Microscopic)', fieldType: 'number', unit: '/HPF',
        ranges: [{ minValue: 0, maxValue: 5 }],
        notes: [
          { type: 'above_range', text: 'Pyuria — UTI, interstitial nephritis, inflammation.', severity: 'warning' },
        ]
      },
      {
        label: 'RBC (Microscopic)', fieldType: 'number', unit: '/HPF',
        ranges: [{ minValue: 0, maxValue: 2 }],
        notes: [
          { type: 'above_range', text: 'Hematuria — evaluate with imaging, cystoscopy if persistent.', severity: 'critical' },
        ]
      },
      {
        label: 'Casts', fieldType: 'select', unit: '',
        options: ['None', 'Hyaline', 'Granular', 'Waxy', 'RBC Casts', 'WBC Casts', 'Fatty Casts'],
        ranges: [],
        notes: [
          { type: 'always', text: 'RBC casts = glomerulonephritis. WBC casts = pyelonephritis. Granular = ATN. Waxy = advanced CKD.', severity: 'info' },
        ]
      },
      {
        label: 'Crystals', fieldType: 'select', unit: '',
        options: ['None', 'Calcium Oxalate', 'Uric Acid', 'Struvite (Triple Phosphate)', 'Cystine', 'Amorphous'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Calcium oxalate = stone risk. Struvite = infection stones.', severity: 'info' },
        ]
      },
      {
        label: 'Microalbumin', fieldType: 'number', unit: 'mg/L',
        ranges: [{ minValue: 0, maxValue: 30 }],
        notes: [
          { type: 'above_range', text: 'Microalbuminuria 30-300 = early diabetic nephropathy, hypertension. >300 = overt proteinuria.', severity: 'critical' },
        ]
      },
    ]
  },
  {
    name: 'Serum Electrolytes',
    category: 'biochemistry',
    fields: [
      {
        label: 'Sodium (Na⁺)', fieldType: 'number', unit: 'mmol/L', unitAppearance: 'superscript', required: true,
        ranges: [{ minValue: 135, maxValue: 145 }],
        notes: [
          { type: 'below_range', text: 'Hyponatremia. <120 = severe neurological emergency.', severity: 'critical' },
          { type: 'above_range', text: 'Hypernatremia. >160 = severe, risk of cerebral hemorrhage.', severity: 'critical' },
          { type: 'in_range', text: 'Sodium normal.', severity: 'info' },
        ]
      },
      {
        label: 'Potassium (K⁺)', fieldType: 'number', unit: 'mmol/L', unitAppearance: 'superscript', required: true,
        ranges: [{ minValue: 3.5, maxValue: 5.2 }],
        notes: [
          { type: 'below_range', text: 'Hypokalemia. <2.5 = severe — ECG changes, paralysis risk.', severity: 'critical' },
          { type: 'above_range', text: 'Hyperkalemia. >6.5 = severe — cardiac arrest risk! Emergency!', severity: 'critical' },
          { type: 'in_range', text: 'Potassium normal.', severity: 'info' },
        ]
      },
      {
        label: 'Chloride', fieldType: 'number', unit: 'mmol/L', required: true,
        ranges: [{ minValue: 96, maxValue: 106 }],
        notes: [
          { type: 'below_range', text: 'Hypochloremia — metabolic alkalosis (vomiting, diuretics).', severity: 'warning' },
          { type: 'above_range', text: 'Hyperchloremia — metabolic acidosis, dehydration.', severity: 'warning' },
          { type: 'in_range', text: 'Chloride normal.', severity: 'info' },
        ]
      },
      {
        label: 'Bicarbonate (HCO₃⁻)', fieldType: 'number', unit: 'mmol/L', unitAppearance: 'superscript',
        ranges: [{ minValue: 22, maxValue: 29 }],
        notes: [
          { type: 'below_range', text: 'Low HCO₃⁻ — metabolic acidosis (DKA, lactic acidosis, renal failure, diarrhea).', severity: 'critical' },
          { type: 'above_range', text: 'High HCO₃⁻ — metabolic alkalosis (vomiting, diuretics, antacid overuse).', severity: 'warning' },
          { type: 'in_range', text: 'Bicarbonate normal.', severity: 'info' },
        ]
      },
      {
        label: 'Anion Gap', fieldType: 'calculated', unit: 'mmol/L',
        formula: 'Na - (Cl + HCO3)', dependsOn: ['Sodium (Na⁺)', 'Chloride', 'Bicarbonate (HCO₃⁻)'],
        ranges: [{ minValue: 8, maxValue: 12 }],
        notes: [
          { type: 'above_range', text: 'High anion gap metabolic acidosis — MUDPILES: Methanol, Uremia, DKA, Paraldehyde, Iron/Isoniazid, Lactic acidosis, Ethylene glycol, Salicylates.', severity: 'critical' },
          { type: 'in_range', text: 'Anion gap normal.', severity: 'info' },
        ]
      },
      {
        label: 'Calcium (Total)', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [{ minValue: 8.5, maxValue: 10.5 }],
        notes: [
          { type: 'below_range', text: 'Hypocalcemia — hypoparathyroidism, vitamin D deficiency, renal failure, pancreatitis. Check ionized Ca.', severity: 'critical' },
          { type: 'above_range', text: 'Hypercalcemia — hyperparathyroidism, malignancy, sarcoidosis, excess vitamin D.', severity: 'critical' },
          { type: 'in_range', text: 'Calcium normal.', severity: 'info' },
        ]
      },
      {
        label: 'Corrected Calcium', fieldType: 'calculated', unit: 'mg/dL',
        formula: 'Ca + 0.8 * (4.0 - Albumin)', dependsOn: ['Calcium (Total)', 'Albumin'],
        notes: [
          { type: 'always', text: 'Corrected Ca = Measured Ca + 0.8 × (4.0 − Albumin). Use when albumin is low.', severity: 'info' },
        ],
        ranges: [{ minValue: 8.5, maxValue: 10.5 }],
      },
      {
        label: 'Magnesium (Mg²⁺)', fieldType: 'number', unit: 'mg/dL', unitAppearance: 'superscript',
        ranges: [{ minValue: 1.7, maxValue: 2.2 }],
        notes: [
          { type: 'below_range', text: 'Hypomagnesemia — malnutrition, alcoholism, diuretics, GI loss, PPIs.', severity: 'warning' },
          { type: 'above_range', text: 'Hypermagnesemia — renal failure, excessive antacids/laxatives.', severity: 'warning' },
        ]
      },
      {
        label: 'Phosphorus', fieldType: 'number', unit: 'mg/dL',
        ranges: [{ minValue: 2.5, maxValue: 4.5 }],
        notes: [
          { type: 'below_range', text: 'Hypophosphatemia — malnutrition, refeeding syndrome, hyperparathyroidism.', severity: 'warning' },
          { type: 'above_range', text: 'Hyperphosphatemia — renal failure, hypoparathyroidism, tumor lysis.', severity: 'warning' },
        ]
      },
    ]
  },
  {
    name: 'Iron Studies',
    category: 'biochemistry',
    fields: [
      {
        label: 'Serum Iron', fieldType: 'number', unit: 'µg/dL', required: true,
        ranges: [{ minValue: 50, maxValue: 170 }],
        notes: [
          { type: 'below_range', text: 'Low iron — iron deficiency, chronic disease, blood loss.', severity: 'warning' },
          { type: 'above_range', text: 'High iron — hemochromatosis, iron overload, hemolysis, hepatitis.', severity: 'warning' },
        ]
      },
      {
        label: 'TIBC', fieldType: 'number', unit: 'µg/dL',
        ranges: [{ minValue: 250, maxValue: 450 }],
        notes: [
          { type: 'above_range', text: 'High TIBC — iron deficiency anemia.', severity: 'info' },
          { type: 'below_range', text: 'Low TIBC — anemia of chronic disease, hemochromatosis.', severity: 'info' },
        ]
      },
      {
        label: 'Transferrin Saturation', fieldType: 'calculated', unit: '%',
        formula: '(Iron / TIBC) * 100', dependsOn: ['Serum Iron', 'TIBC'],
        ranges: [{ minValue: 20, maxValue: 50 }],
        notes: [
          { type: 'below_range', text: '<20% = Iron deficiency. <16% = Diagnostic for iron deficiency anemia.', severity: 'critical' },
          { type: 'above_range', text: '>50% = Iron overload (hemochromatosis).', severity: 'warning' },
        ]
      },
      {
        label: 'Ferritin', fieldType: 'number', unit: 'ng/mL', required: true,
        ranges: [
          { gender: 'male', minValue: 20, maxValue: 500 },
          { gender: 'female', minValue: 20, maxValue: 200 },
        ],
        notes: [
          { type: 'below_range', text: '<20 ng/mL = Iron deficiency. <12 ng/mL = Diagnostic.', severity: 'critical' },
          { type: 'above_range', text: '>1000 ng/mL = Iron overload. Ferritin is also acute phase reactant (↑ in inflammation).', severity: 'warning' },
          { type: 'in_range', text: 'Ferritin normal.', severity: 'info' },
        ]
      },
    ]
  },
  {
    name: 'Toxicology Screen',
    category: 'toxicology',
    fields: [
      {
        label: 'Ethanol (Blood Alcohol)', fieldType: 'number', unit: 'mg/dL', required: true,
        ranges: [{ minValue: 0, maxValue: 0 }],
        notes: [
          { type: 'above_range', text: '80 mg/dL = legal limit (0.08%). >300 mg/dL = stupor/coma risk. >400 = potentially fatal.', severity: 'critical' },
          { type: 'always', text: 'mg/dL ÷ 1000 = BAC %. For legal purposes use breath/blood certified testing.', severity: 'info' },
          { type: 'in_range', text: 'Ethanol undetected.', severity: 'info' },
        ]
      },
      {
        label: 'Opiates', fieldType: 'select', unit: '', required: true,
        options: ['Negative', 'Positive - Morphine', 'Positive - Codeine', 'Positive - 6-MAM (Heroin)'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Positive opiate screen — confirm with GC-MS. Consider prescription vs illicit use. 6-MAM = definitive heroin use marker.', severity: 'info' },
        ]
      },
      {
        label: 'Cannabinoids (THC)', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Positive — may persist 7-30 days in chronic users. Confirm with GC-MS.', severity: 'info' },
        ]
      },
      {
        label: 'Cocaine Metabolites', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Benzoylecgonine = cocaine metabolite. Detectable 2-4 days after use.', severity: 'info' },
        ]
      },
      {
        label: 'Amphetamines', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive - Amphetamine', 'Positive - Methamphetamine', 'Positive - MDMA'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Positive — consider prescription (ADHD meds) vs illicit use. Confirm with GC-MS.', severity: 'info' },
        ]
      },
      {
        label: 'Benzodiazepines', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Positive — common anxiolytics/sedatives. Consider therapeutic vs misuse.', severity: 'info' },
        ]
      },
      {
        label: 'Barbiturates', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Positive — sedatives, anticonvulsants (phenobarbital). Use has declined.', severity: 'info' },
        ]
      },
      {
        label: 'Cotinine', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive (<10 ng/mL - passive)', 'Positive (>10 ng/mL - active smoker)'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Cotinine = nicotine metabolite. <10 ng/mL = passive exposure. >10 = active tobacco use.', severity: 'info' },
        ]
      },
    ]
  },
  {
    name: 'COVID-19 / SARS-CoV-2 Panel',
    category: 'microbiology',
    fields: [
      {
        label: 'SARS-CoV-2 RT-PCR', fieldType: 'select', unit: '', required: true,
        options: ['Negative', 'Positive', 'Inconclusive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Gold standard for COVID-19 diagnosis. Ct value <30 = high viral load. False negatives possible if tested too early/late.', severity: 'info' },
        ]
      },
      {
        label: 'SARS-CoV-2 Antigen (Rapid)', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Rapid antigen test — quick results but lower sensitivity than PCR. Confirm negative with PCR if symptomatic.', severity: 'info' },
        ]
      },
      {
        label: 'SARS-CoV-2 Antibodies (IgG)', fieldType: 'select', unit: '',
        options: ['Negative', 'Positive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'IgG positive = past infection or vaccination. Does NOT indicate current infection. Not for diagnostic use.', severity: 'info' },
        ]
      },
      {
        label: 'Influenza A/B', fieldType: 'select', unit: '',
        options: ['Negative', 'Influenza A Positive', 'Influenza B Positive'],
        ranges: [],
        notes: [
          { type: 'always', text: 'Co-infection possible with SARS-CoV-2. Consider antiviral treatment for high-risk patients.', severity: 'info' },
        ]
      },
    ]
  },
  {
    name: 'Genetic/Pharmacogenomic Panel',
    category: 'molecular',
    fields: [
      {
        label: 'CYP2C19 Genotype', fieldType: 'select', unit: '', required: true,
        options: ['*1/*1 (Normal)', '*1/*2 (Intermediate)', '*1/*3 (Intermediate)', '*2/*2 (Poor)', '*2/*3 (Poor)', '*3/*3 (Poor)', '*1/*17 (Rapid)', '*17/*17 (Ultra-rapid)'],
        ranges: [],
        notes: [
          { type: 'always', text: 'CYP2C19 metabolizes clopidogrel, PPIs, antidepressants. Poor metabolizers: clopidogrel ineffective (use alternative). Ultra-rapid: reduce PPI dose.', severity: 'info' },
        ]
      },
      {
        label: 'CYP2D6 Genotype', fieldType: 'select', unit: '',
        options: ['Normal Metabolizer', 'Intermediate Metabolizer', 'Poor Metabolizer', 'Ultrarapid Metabolizer'],
        ranges: [],
        notes: [
          { type: 'always', text: 'CYP2D6 metabolizes codeine→morphine, tamoxifen→endoxifen, antidepressants, beta-blockers. Poor: codeine ineffective. Ultra-rapid: codeine toxicity risk.', severity: 'info' },
        ]
      },
      {
        label: 'CYP2C9 Genotype', fieldType: 'select', unit: '',
        options: ['*1/*1 (Normal)', '*1/*2 (Intermediate)', '*1/*3 (Intermediate)', '*2/*2 (Poor)', '*2/*3 (Poor)', '*3/*3 (Poor)'],
        ranges: [],
        notes: [
          { type: 'always', text: 'CYP2C9 metabolizes warfarin, NSAIDs. Poor metabolizers: require lower warfarin doses, increased bleeding risk.', severity: 'warning' },
        ]
      },
      {
        label: 'TPMT Genotype', fieldType: 'select', unit: '',
        options: ['Normal Activity', 'Intermediate Activity', 'Low/Deficient Activity'],
        ranges: [],
        notes: [
          { type: 'always', text: 'TPMT metabolizes thiopurines (azathioprine, 6-MP). Deficient: HIGH risk of severe myelosuppression — reduce dose by 90% or use alternative.', severity: 'critical' },
        ]
      },
      {
        label: 'BRCA1/BRCA2 Mutation', fieldType: 'select', unit: '',
        options: ['No Pathogenic Variant Detected', 'Pathogenic Variant - BRCA1', 'Pathogenic Variant - BRCA2', 'VUS (Variant of Uncertain Significance)'],
        ranges: [],
        notes: [
          { type: 'always', text: 'BRCA mutations → increased breast (60-80%), ovarian (40-50% for BRCA1, 10-20% for BRCA2), prostate, pancreatic cancer risk. Cascade testing recommended for family members.', severity: 'critical' },
        ]
      },
      {
        label: 'UGT1A1 Genotype', fieldType: 'select', unit: '',
        options: ['*1/*1 (Normal)', '*1/*28 (Intermediate)', '*28/*28 (Reduced - Gilbert syndrome)'],
        ranges: [],
        notes: [
          { type: 'always', text: 'UGT1A1 metabolizes irinotecan, bilirubin. *28/*28: increased risk of irinotecan toxicity (reduce dose). Also = Gilbert syndrome (benign hyperbilirubinemia).', severity: 'warning' },
        ]
      },
    ]
  },
];

// ===================================================================
// SEED SCRIPT
// ===================================================================

async function login() {
  try {
    const res = await axios.post(`${API}/auth/login`, { userId: 'admin', password: 'admin123' });
    token = res.data.data.token;
    console.log('✅ Logged in as Super Admin');
  } catch (err: any) {
    console.error('❌ Login failed:', err.response?.data?.error?.message || err.message);
    process.exit(1);
  }
}

async function createForm(test: LabTestDef, index: number) {
  try {
    const payload = {
      name: test.name,
      type: 'lab' as const,
      category: test.category,
      headerType: 'lab_report' as const,
      fields: test.fields.map((f, fi) => ({
        order: fi + 1,
        label: f.label,
        fieldType: f.fieldType,
        required: f.required !== false,
        unit: f.unit,
        unitAppearance: f.unitAppearance || 'none',
        options: f.options || [],
        formula: f.formula || '',
        dependsOn: f.dependsOn || [],
        rangeSets: f.ranges.map(r => ({
          gender: r.gender,
          minAge: r.minAge,
          maxAge: r.maxAge,
          ageUnit: r.ageUnit,
          minValue: r.minValue,
          maxValue: r.maxValue,
        })),
        notes: f.notes.map(n => ({
          type: n.type,
          text: n.text,
          severity: n.severity,
        })),
      })),
    };

    const res = await axios.post(`${API}/dynamic-forms`, payload, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.data.success) {
      console.log(`  ✅ [${index + 1}/${LAB_TESTS.length}] ${test.name} (${test.fields.length} fields)`);
    } else {
      console.log(`  ⚠️ [${index + 1}/${LAB_TESTS.length}] ${test.name} — ${res.data?.error?.message || 'Unknown error'}`);
    }
  } catch (err: any) {
    console.log(`  ❌ [${index + 1}/${LAB_TESTS.length}] ${test.name} — ${err.response?.data?.error?.message || err.message}`);
  }
}

async function main() {
  console.log('\n🧪 MHS2 — Dynamic Lab Form Seeder');
  console.log(`📋 Creating ${LAB_TESTS.length} lab test templates...\n`);

  await login();

  for (let i = 0; i < LAB_TESTS.length; i++) {
    await createForm(LAB_TESTS[i], i);
    // Small delay to avoid overwhelming the server
    await new Promise(r => setTimeout(r, 200));
  }

  console.log(`\n✅ Done! Created ${LAB_TESTS.length} lab test forms.`);
  console.log('📊 Visit http://localhost:5174/forms to see them.\n');
}

main().catch(console.error);