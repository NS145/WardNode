import mongoose, { Schema, Document } from 'mongoose';

export interface IExecutionLog extends Document {
  runbookId: string;
  runbookName: string;
  namespace: string;
  triggerData: any;
  steps: Record<string, any>;
  startTime: Date;
  endTime: Date;
  status: string;
}

const ExecutionLogSchema: Schema = new Schema({
  runbookId: { type: String, required: true },
  runbookName: { type: String, required: true },
  namespace: { type: String, required: true },
  triggerData: { type: Schema.Types.Mixed },
  steps: { type: Schema.Types.Mixed },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  status: { type: String, required: true }
}, {
  timestamps: true,
  // Immutable logs: Prevent updates and deletes (mostly)
  capped: { size: 1024 * 1024 * 100 } // Example: 100MB capped collection
});

export const ExecutionLog = mongoose.model<IExecutionLog>('ExecutionLog', ExecutionLogSchema);
