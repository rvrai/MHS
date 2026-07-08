import { Schema, model } from 'mongoose';

const dictionaryEntrySchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', default: null, index: true },
  dictType: {
    type: String,
    enum: ['diagnosis', 'procedure', 'medicine', 'exam_type', 'consultation_reason', 'exam_conclusion', 'bank', 'referent_doctor'],
    required: true,
  },
  code: { type: String, required: true },
  label: { type: String, required: true },
  labelLocal: String,
  description: String,
  isGlobal: { type: Boolean, default: false },
  isArchived: { type: Boolean, default: false },
  archivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  archivedAt: Date,
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

dictionaryEntrySchema.index({ dictType: 1, isArchived: 1 });
dictionaryEntrySchema.index({ organizationId: 1, dictType: 1 });
dictionaryEntrySchema.index({ code: 1 }, { unique: true, sparse: true });
dictionaryEntrySchema.index({ label: 'text', code: 'text', description: 'text' });

export const DictionaryEntry = model('DictionaryEntry', dictionaryEntrySchema);
