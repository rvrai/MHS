/**
 * Clinical Observation Form Seeder — Matches Mongoose Schema
 * Run: npx tsx server/seed-clinical-forms.ts
 */
import axios from 'axios';

const API = 'http://localhost:3001/api'; let token = '';

const opt = (arr: string[]): { label: string; value: string }[] => arr.map(v => ({ label: v, value: v }));

interface FieldDef {
  order: number; label: string; fieldType: 'text'|'number'|'dropdown'|'checkbox'|'radio'|'date'|'formula';
  required?: boolean; dataType: 'string'|'number'|'boolean'|'date';
  restrictions?: { min?: number; max?: number }; unit?: string; unitDisplay?: string;
  formulaExpression?: string; dependsOnFields?: string[];
  options?: { label: string; value: any }[];
  rangeSets?: { gender?: 'male'|'female'|'all'; minAge?: number; maxAge?: number; normalMin: number; normalMax: number }[];
  aboveRangeNote?: string; belowRangeNote?: string; inRangeNote?: string; alwaysShowNote?: string;
}

interface TestDef { name: string; category: string; fields: FieldDef[]; }

// Fixed LFT — use proper formula field labels
const LFT: TestDef = {
  name: 'Liver Function Test (LFT)', category: 'biochemistry', fields: [
    {order:1,label:'ALT (SGPT)',fieldType:'number',dataType:'number',required:true,unit:'U/L',restrictions:{min:0,max:5000},rangeSets:[{gender:'male',normalMin:10,normalMax:55},{gender:'female',normalMin:7,normalMax:35}],aboveRangeNote:'Hepatocellular injury — hepatitis, NAFLD, drugs.',inRangeNote:'ALT normal.'},
    {order:2,label:'AST (SGOT)',fieldType:'number',dataType:'number',required:true,unit:'U/L',restrictions:{min:0,max:5000},rangeSets:[{normalMin:8,normalMax:48}],aboveRangeNote:'Hepatocellular or muscle injury.'},
    {order:3,label:'ALP',fieldType:'number',dataType:'number',unit:'U/L',restrictions:{min:0,max:2000},rangeSets:[{normalMin:44,normalMax:147}],aboveRangeNote:'Biliary obstruction, bone disease, pregnancy.'},
    {order:4,label:'GGT',fieldType:'number',dataType:'number',unit:'U/L',restrictions:{min:0,max:1000},rangeSets:[{normalMin:9,normalMax:48}],aboveRangeNote:'Alcohol, biliary disease.'},
    {order:5,label:'Total Bilirubin',fieldType:'number',dataType:'number',required:true,unit:'mg/dL',restrictions:{min:0,max:50},rangeSets:[{normalMin:0.1,normalMax:1.2}],aboveRangeNote:'Jaundice — hemolysis, Gilbert, obstruction, hepatitis.',inRangeNote:'Normal.'},
    {order:6,label:'Direct Bilirubin',fieldType:'number',dataType:'number',unit:'mg/dL',restrictions:{min:0,max:30},rangeSets:[{normalMin:0,normalMax:0.3}],aboveRangeNote:'Obstructive jaundice, hepatitis.'},
    {order:7,label:'Total Protein',fieldType:'number',dataType:'number',required:true,unit:'g/dL',restrictions:{min:1,max:15},rangeSets:[{normalMin:6.0,normalMax:8.3}],belowRangeNote:'Malnutrition, liver disease, nephrotic.'},
    {order:8,label:'Albumin',fieldType:'number',dataType:'number',required:true,unit:'g/dL',restrictions:{min:1,max:10},rangeSets:[{normalMin:3.5,normalMax:5.5}],belowRangeNote:'Chronic liver disease, malnutrition.'},
  ]
};

// Fixed RFT — use proper formula field labels
const RFT: TestDef = {
  name: 'Renal Function Test (RFT)', category: 'biochemistry', fields: [
    {order:1,label:'BUN',fieldType:'number',dataType:'number',required:true,unit:'mg/dL',restrictions:{min:0,max:300},rangeSets:[{normalMin:7,normalMax:20}],aboveRangeNote:'Dehydration, renal impairment. >100=Renal failure.',belowRangeNote:'Liver disease, malnutrition.',inRangeNote:'BUN normal.'},
    {order:2,label:'Creatinine',fieldType:'number',dataType:'number',required:true,unit:'mg/dL',restrictions:{min:0,max:30},rangeSets:[{gender:'male',normalMin:0.7,normalMax:1.3},{gender:'female',normalMin:0.6,normalMax:1.1}],aboveRangeNote:'Acute or chronic kidney injury.',inRangeNote:'Normal.'},
    {order:3,label:'Uric Acid',fieldType:'number',dataType:'number',unit:'mg/dL',restrictions:{min:0,max:30},rangeSets:[{gender:'male',normalMin:3.4,normalMax:7.0},{gender:'female',normalMin:2.4,normalMax:6.0}],aboveRangeNote:'Hyperuricemia — gout, urate nephropathy.',belowRangeNote:'Fanconi syndrome, drugs.'},
    {order:4,label:'Sodium (Na)',fieldType:'number',dataType:'number',required:true,unit:'mmol/L',restrictions:{min:100,max:200},rangeSets:[{normalMin:135,normalMax:145}],belowRangeNote:'<135=Hyponatremia. <120=Neurological emergency!',aboveRangeNote:'>145=Hypernatremia.',inRangeNote:'Sodium normal.'},
    {order:5,label:'Potassium (K)',fieldType:'number',dataType:'number',required:true,unit:'mmol/L',restrictions:{min:1,max:10},rangeSets:[{normalMin:3.5,normalMax:5.2}],belowRangeNote:'Hypokalemia. <2.5=Severe!',aboveRangeNote:'Hyperkalemia. >6.5=Cardiac arrest!',inRangeNote:'Potassium normal.'},
    {order:6,label:'Chloride',fieldType:'number',dataType:'number',required:true,unit:'mmol/L',restrictions:{min:50,max:150},rangeSets:[{normalMin:96,normalMax:106}],belowRangeNote:'Vomiting, diuretics.',aboveRangeNote:'Dehydration, acidosis.',inRangeNote:'Chloride normal.'},
  ]
};

// ===================================================================
// CLINICAL OBSERVATION FORMS — WHO/FDA compliant
// ===================================================================

const CLINICAL_FORMS: TestDef[] = [
  {
    name: 'Vital Signs — Basic',
    category: 'vitals',
    fields: [
      {order:1,label:'Temperature',fieldType:'number',dataType:'number',required:true,unit:'°F',unitDisplay:'superscript',restrictions:{min:90,max:110},rangeSets:[{normalMin:97.0,normalMax:99.0}],aboveRangeNote:'Fever ≥100.4°F (38°C). Infectious/inflammatory process.',belowRangeNote:'Hypothermia <95°F. Sepsis, exposure, endocrine.',inRangeNote:'Afebrile.'},
      {order:2,label:'Temperature (°C)',fieldType:'formula',dataType:'number',unit:'°C',formulaExpression:'(Temperature - 32) * 5 / 9',rangeSets:[{normalMin:36.1,normalMax:37.2}],alwaysShowNote:'°C = (°F − 32) × 5/9.'},
      {order:3,label:'Heart Rate',fieldType:'number',dataType:'number',required:true,unit:'bpm',restrictions:{min:30,max:250},rangeSets:[{minAge:18,normalMin:60,normalMax:100},{minAge:6,maxAge:12,normalMin:70,normalMax:110},{minAge:0,maxAge:1,normalMin:100,normalMax:160}],aboveRangeNote:'Tachycardia — pain, fever, anxiety, dehydration, arrhythmia.',belowRangeNote:'Bradycardia — athletic, hypothyroid, heart block, medications.',inRangeNote:'Heart rate normal.'},
      {order:4,label:'Respiratory Rate',fieldType:'number',dataType:'number',required:true,unit:'/min',restrictions:{min:8,max:60},rangeSets:[{minAge:18,normalMin:12,normalMax:20},{minAge:1,maxAge:12,normalMin:18,normalMax:30},{minAge:0,maxAge:1,normalMin:30,normalMax:60}],aboveRangeNote:'Tachypnea — fever, anxiety, respiratory disease, acidosis.',belowRangeNote:'Bradypnea — sedation, CNS depression, hypothyroidism.',inRangeNote:'Respiratory rate normal.'},
      {order:5,label:'Systolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:60,max:250},rangeSets:[{minAge:18,normalMin:90,normalMax:120},{minAge:60,normalMin:100,normalMax:140}],aboveRangeNote:'Hypertension: Stage 1 130-139, Stage 2 ≥140. Evaluate organ damage.',belowRangeNote:'Hypotension <90. Shock, dehydration, medications.',inRangeNote:'Systolic BP normal.'},
      {order:6,label:'Diastolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:30,max:150},rangeSets:[{minAge:18,normalMin:60,normalMax:80}],aboveRangeNote:'Diastolic hypertension ≥90. Cardiovascular risk.',belowRangeNote:'Diastolic hypotension <60. Consider aortic regurgitation, vasodilation.',inRangeNote:'Diastolic BP normal.'},
      {order:7,label:'BP Category',fieldType:'formula',dataType:'number',alwaysShowNote:'Based on 2017 ACC/AHA guidelines: <120/80=Normal, 120-129/<80=Elevated, 130-139/80-89=Stage 1 HTN, ≥140/≥90=Stage 2 HTN.'},
      {order:8,label:'SpO₂ (Oxygen Saturation)',fieldType:'number',dataType:'number',required:true,unit:'%',restrictions:{min:50,max:100},rangeSets:[{normalMin:95,normalMax:100}],belowRangeNote:'<95%=Hypoxia. <90%=Severe — supplemental O₂ needed. <88%=Critical (COPD target 88-92%).',aboveRangeNote:'>100% on room air — recalibrate.',inRangeNote:'SpO₂ normal on room air.'},
    ]
  },
  {
    name: 'Vital Signs — Blood Pressure Only',
    category: 'vitals',
    fields: [
      {order:1,label:'Systolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:60,max:250},rangeSets:[{minAge:18,normalMin:90,normalMax:120}],aboveRangeNote:'Stage 1: 130-139. Stage 2: ≥140. Hypertensive crisis: >180.',belowRangeNote:'Hypotension.',inRangeNote:'Normal systolic.'},
      {order:2,label:'Diastolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:30,max:150},rangeSets:[{minAge:18,normalMin:60,normalMax:80}],aboveRangeNote:'Diastolic HTN ≥90.',belowRangeNote:'Hypotension <60.',inRangeNote:'Normal diastolic.'},
      {order:3,label:'MAP (Mean Arterial Pressure)',fieldType:'formula',dataType:'number',unit:'mmHg',formulaExpression:'Diastolic + ((Systolic - Diastolic) / 3)',rangeSets:[{normalMin:70,normalMax:100}],alwaysShowNote:'MAP = DBP + (SBP−DBP)/3. MAP<65=Inadequate organ perfusion.',belowRangeNote:'MAP<65=Hypoperfusion risk.'},
      {order:4,label:'Pulse Pressure',fieldType:'formula',dataType:'number',unit:'mmHg',formulaExpression:'Systolic - Diastolic',rangeSets:[{normalMin:30,normalMax:50}],aboveRangeNote:'Wide PP>60=Arterial stiffness, aortic regurgitation.',belowRangeNote:'Narrow PP<25=Cardiac tamponade, aortic stenosis.'},
    ]
  },
  {
    name: 'Common Cold / Fever Assessment',
    category: 'general',
    fields: [
      {order:1,label:'Temperature',fieldType:'number',dataType:'number',required:true,unit:'°F',unitDisplay:'superscript',restrictions:{min:90,max:110},rangeSets:[{normalMin:97.0,normalMax:99.0}],aboveRangeNote:'Fever. Grade: 100.4-102°F=Low, 102-104°F=Moderate, >104°F=High.',belowRangeNote:'Hypothermia.',inRangeNote:'Afebrile.'},
      {order:2,label:'Weight',fieldType:'number',dataType:'number',required:true,unit:'kg',restrictions:{min:1,max:300},alwaysShowNote:'Required for medication dosing in pediatric population.'},
      {order:3,label:'Height',fieldType:'number',dataType:'number',required:true,unit:'cm',restrictions:{min:20,max:250}},
      {order:4,label:'BMI',fieldType:'formula',dataType:'number',unit:'kg/m²',formulaExpression:'Weight / ((Height / 100) * (Height / 100))',rangeSets:[{normalMin:18.5,normalMax:24.9}],aboveRangeNote:'25-29.9=Overweight. 30-34.9=Obese Class I. ≥35=Obese Class II+.',belowRangeNote:'<18.5=Underweight. Nutritional assessment needed.',inRangeNote:'Healthy weight.'},
      {order:5,label:'Heart Rate',fieldType:'number',dataType:'number',required:true,unit:'bpm',restrictions:{min:30,max:250},rangeSets:[{minAge:18,normalMin:60,normalMax:100}],aboveRangeNote:'Tachycardia — fever increases HR ~10 bpm per °F.',inRangeNote:'Normal.'},
      {order:6,label:'Respiratory Rate',fieldType:'number',dataType:'number',required:true,unit:'/min',restrictions:{min:8,max:60},rangeSets:[{minAge:18,normalMin:12,normalMax:20}],aboveRangeNote:'Tachypnea in fever.',inRangeNote:'Normal.'},
      {order:7,label:'SpO₂',fieldType:'number',dataType:'number',unit:'%',restrictions:{min:50,max:100},rangeSets:[{normalMin:95,normalMax:100}],belowRangeNote:'<95%=Hypoxia — consider pneumonia, COVID-19, bronchitis.'},
      {order:8,label:'Symptoms',fieldType:'dropdown',dataType:'string',options:opt(['Fever','Cough','Sore Throat','Runny Nose','Body Ache','Headache','Fatigue','Nasal Congestion','Sneezing']),alwaysShowNote:'Select predominant symptom(s).'},
      {order:9,label:'Duration',fieldType:'dropdown',dataType:'string',options:opt(['<24 hours','1-3 days','3-7 days','1-2 weeks','>2 weeks']),alwaysShowNote:'Prolonged >2 weeks — consider bacterial infection, sinusitis.'},
      {order:10,label:'Severity',fieldType:'dropdown',dataType:'string',options:opt(['Mild — able to work','Moderate — some limitation','Severe — bedridden']),alwaysShowNote:'Severe + high fever + hypoxia = urgent evaluation.'},
    ]
  },
  {
    name: 'Pediatric Growth Assessment',
    category: 'pediatric',
    fields: [
      {order:1,label:'Age (Months)',fieldType:'number',dataType:'number',required:true,unit:'months',restrictions:{min:0,max:216},alwaysShowNote:'Enter age in months for growth chart plotting.'},
      {order:2,label:'Weight',fieldType:'number',dataType:'number',required:true,unit:'kg',restrictions:{min:1,max:150}},
      {order:3,label:'Height/Length',fieldType:'number',dataType:'number',required:true,unit:'cm',restrictions:{min:20,max:200}},
      {order:4,label:'Head Circumference',fieldType:'number',dataType:'number',unit:'cm',restrictions:{min:25,max:60},alwaysShowNote:'Measure until 36 months. Important for neurodevelopment assessment.'},
      {order:5,label:'Weight-for-Age Percentile',fieldType:'formula',dataType:'number',unit:'%',alwaysShowNote:'WHO growth standards. <3rd percentile = underweight. >97th = overweight.'},
      {order:6,label:'Height-for-Age Percentile',fieldType:'formula',dataType:'number',unit:'%',alwaysShowNote:'<3rd percentile = stunting. Consider chronic malnutrition or endocrine disorder.'},
      {order:7,label:'BMI-for-Age Percentile',fieldType:'formula',dataType:'number',unit:'%',alwaysShowNote:'<5th=Underweight. 85-95th=Overweight. ≥95th=Obese. CDC/WHO 2024 standards.'},
    ]
  },
  {
    name: 'Prenatal Checkup',
    category: 'obstetric',
    fields: [
      {order:1,label:'Gestational Age',fieldType:'number',dataType:'number',required:true,unit:'weeks',restrictions:{min:4,max:42},alwaysShowNote:'Based on LMP or ultrasound dating.'},
      {order:2,label:'Weight',fieldType:'number',dataType:'number',required:true,unit:'kg',restrictions:{min:30,max:200}},
      {order:3,label:'Systolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:60,max:250},rangeSets:[{normalMin:90,normalMax:140}],aboveRangeNote:'≥140/90 = Gestational HTN. ≥160/110 = Severe — preeclampsia risk! Monitor proteinuria.',inRangeNote:'BP normal for pregnancy.'},
      {order:4,label:'Diastolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:30,max:150},rangeSets:[{normalMin:60,normalMax:90}],aboveRangeNote:'Diastolic ≥90 — preeclampsia risk.'},
      {order:5,label:'Fundal Height',fieldType:'number',dataType:'number',required:true,unit:'cm',restrictions:{min:10,max:45},alwaysShowNote:'Fundal height (cm) ≈ gestational age (weeks) after 20 weeks. Difference >3cm needs ultrasound.'},
      {order:6,label:'Fetal Heart Rate',fieldType:'number',dataType:'number',required:true,unit:'bpm',restrictions:{min:80,max:200},rangeSets:[{normalMin:110,normalMax:160}],aboveRangeNote:'Tachycardia >160 — maternal fever, fetal distress, chorioamnionitis.',belowRangeNote:'Bradycardia <110 — fetal distress, cord compression.',inRangeNote:'FHR normal.'},
      {order:7,label:'Fetal Movement',fieldType:'dropdown',dataType:'string',required:true,options:opt(['Active','Normal','Reduced','Absent (Emergency!)']),alwaysShowNote:'Reduced/absent movements ≥24 weeks = urgent evaluation. <10 movements in 2 hours = abnormal.'},
      {order:8,label:'Edema',fieldType:'dropdown',dataType:'string',options:opt(['None','Mild ankle','Moderate — hands/face','Severe — generalized']),alwaysShowNote:'Sudden severe edema + HTN + proteinuria = preeclampsia until proven otherwise.'},
      {order:9,label:'Hb (Anemia Screen)',fieldType:'number',dataType:'number',unit:'g/dL',restrictions:{min:4,max:20},rangeSets:[{normalMin:11.0,normalMax:14.0}],belowRangeNote:'<11 g/dL=Anemia in pregnancy. WHO cutoff: T1 11.0, T2 10.5, T3 11.0. Supplement iron+folate.'},
    ]
  },
  {
    name: 'Diabetes Follow-up',
    category: 'general',
    fields: [
      {order:1,label:'Fasting Glucose',fieldType:'number',dataType:'number',required:true,unit:'mg/dL',restrictions:{min:20,max:600},rangeSets:[{normalMin:70,normalMax:130}],aboveRangeNote:'>130=Fasting hyperglycemia. Target <130 per ADA.',belowRangeNote:'<70=Hypoglycemia. Treat with 15g fast carbs.'},
      {order:2,label:'Post-Prandial Glucose',fieldType:'number',dataType:'number',unit:'mg/dL',restrictions:{min:20,max:600},rangeSets:[{normalMin:70,normalMax:180}],aboveRangeNote:'>180=Post-prandial hyperglycemia. Target <180 per ADA.',alwaysShowNote:'Measured 2 hours after meal.'},
      {order:3,label:'HbA1c',fieldType:'number',dataType:'number',required:true,unit:'%',restrictions:{min:3,max:20},rangeSets:[{normalMin:4.0,normalMax:7.0}],aboveRangeNote:'>7%=Above target. ADA target <7% for most adults. ACCORD: tight control risks in elderly.',inRangeNote:'At target <7%.'},
      {order:4,label:'Systolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:60,max:250},rangeSets:[{normalMin:90,normalMax:130}],aboveRangeNote:'BP target <130/80 in diabetes (ADA 2024).'},
      {order:5,label:'Diastolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:30,max:150},rangeSets:[{normalMin:60,normalMax:80}],aboveRangeNote:'Target <80.'},
      {order:6,label:'Foot Exam',fieldType:'dropdown',dataType:'string',required:true,options:opt(['Normal','Calluses','Ulcer','Infection','Deformity','Amputation']),alwaysShowNote:'Annual comprehensive foot exam required. Monofilament test for neuropathy.'},
      {order:7,label:'Eye Exam',fieldType:'dropdown',dataType:'string',options:opt(['Normal','Non-proliferative DR','Proliferative DR','Macular Edema','Not Done']),alwaysShowNote:'Annual dilated eye exam. Diabetic retinopathy = leading cause of blindness in working age.'},
    ]
  },
  {
    name: 'Cardiac Risk Assessment',
    category: 'cardiac',
    fields: [
      {order:1,label:'Age',fieldType:'number',dataType:'number',required:true,unit:'years',restrictions:{min:20,max:120},alwaysShowNote:'ASCVD risk calculator: age ≥40 years for formal risk scoring.'},
      {order:2,label:'Systolic BP',fieldType:'number',dataType:'number',required:true,unit:'mmHg',restrictions:{min:60,max:250}},
      {order:3,label:'Total Cholesterol',fieldType:'number',dataType:'number',required:true,unit:'mg/dL',restrictions:{min:50,max:500}},
      {order:4,label:'HDL Cholesterol',fieldType:'number',dataType:'number',required:true,unit:'mg/dL',restrictions:{min:20,max:150}},
      {order:5,label:'Smoking Status',fieldType:'dropdown',dataType:'string',required:true,options:opt(['Never','Former','Current']),alwaysShowNote:'Current smoking = major ASCVD risk factor.'},
      {order:6,label:'Diabetes',fieldType:'dropdown',dataType:'string',required:true,options:opt(['No','Yes']),alwaysShowNote:'Diabetes = ASCVD risk equivalent per ACC/AHA.'},
      {order:7,label:'Family History of Premature CAD',fieldType:'dropdown',dataType:'string',options:opt(['No','Yes — Male <55','Yes — Female <65']),alwaysShowNote:'First-degree relative with MI/CAD at age <55 (M) or <65 (F).'},
      {order:8,label:'10-Year ASCVD Risk',fieldType:'formula',dataType:'number',unit:'%',alwaysShowNote:'ACC/AHA Pooled Cohort Equation. <5%=Low, 5-7.5%=Borderline, 7.5-20%=Intermediate, ≥20%=High risk. Statin recommended if ≥7.5%.',aboveRangeNote:'≥7.5% = Moderate-high intensity statin recommended. ≥20% = High intensity statin.',inRangeNote:'Low ASCVD risk.'},
    ]
  },
  {
    name: 'Mental Health Screening (PHQ-9/GAD-7)',
    category: 'neurological',
    fields: [
      {order:1,label:'PHQ-9 Score (Depression)',fieldType:'number',dataType:'number',required:true,unit:'/27',restrictions:{min:0,max:27},rangeSets:[{normalMin:0,normalMax:4}],aboveRangeNote:'5-9=Mild. 10-14=Moderate. 15-19=Moderately Severe. ≥20=Severe — refer psychiatry.',belowRangeNote:'N/A',inRangeNote:'No significant depressive symptoms.'},
      {order:2,label:'GAD-7 Score (Anxiety)',fieldType:'number',dataType:'number',required:true,unit:'/21',restrictions:{min:0,max:21},rangeSets:[{normalMin:0,normalMax:4}],aboveRangeNote:'5-9=Mild. 10-14=Moderate. ≥15=Severe anxiety — refer.',inRangeNote:'No significant anxiety.'},
      {order:3,label:'Suicidal Ideation',fieldType:'dropdown',dataType:'string',required:true,options:opt(['None','Passive thoughts','Active plan','Active with intent']),alwaysShowNote:'Any active ideation = psychiatric emergency. Refer to ED/crisis team immediately. PHQ-9 question #9.'},
      {order:4,label:'Sleep (hours/night)',fieldType:'number',dataType:'number',unit:'hours',restrictions:{min:0,max:24},rangeSets:[{minAge:18,normalMin:7,normalMax:9}],belowRangeNote:'<7 hours = insufficient sleep. Linked to depression, CVD, obesity.',aboveRangeNote:'>10 hours = hypersomnia. Evaluate depression, sleep apnea.'},
      {order:5,label:'Substance Use Risk',fieldType:'dropdown',dataType:'string',options:opt(['None','Low','Moderate','High']),alwaysShowNote:'Screen with AUDIT-C (alcohol), DAST-10 (drugs). High risk = refer to addiction services.'},
    ]
  },
];

async function login() {
  const res = await axios.post(`${API}/auth/login`, { userId: 'admin', password: 'admin123' });
  token = res.data.data.token;
  console.log('✅ Logged in');
}

async function main() {
  const allForms = [LFT, RFT, ...CLINICAL_FORMS];
  console.log(`🩺 Creating ${allForms.length} clinical + lab forms...\n`);
  await login();
  const headers = { Authorization: `Bearer ${token}` };

  for (let i = 0; i < allForms.length; i++) {
    const t = allForms[i];
    try {
      const res = await axios.post(`${API}/dynamic-forms`, {
        name: t.name, type: t.category === 'vitals' || t.category === 'general' || t.category === 'obstetric' || t.category === 'cardiac' || t.category === 'neurological' || t.category === 'pediatric' ? 'clinical' : 'lab',
        category: t.category, headerType: 'clinical_report',
        fields: t.fields,
      }, { headers });
      if (res.data.success) console.log(`  ✅ [${i+1}/${allForms.length}] ${t.name} (${t.fields.length} fields)`);
      else console.log(`  ⚠️  [${i+1}/${allForms.length}] ${t.name} — ${res.data.error?.message}`);
    } catch (err: any) {
      console.log(`  ❌ [${i+1}/${allForms.length}] ${t.name} — ${err.response?.data?.error?.message || err.message}`);
    }
    await new Promise(r => setTimeout(r, 300));
  }
  console.log(`\n✅ Done! ${allForms.length} forms created.\n`);
}
main().catch(console.error);