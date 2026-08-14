import React from 'react';
import { CheckCircle2, User, Mail, Phone, Calendar, GraduationCap, RotateCcw, Edit3, Globe, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { SubmissionResult } from '../types';

interface SuccessStateProps {
  result: SubmissionResult;
  onReset: () => void;
  onEdit: () => void;
}

export const SuccessState: React.FC<SuccessStateProps> = ({ result, onReset, onEdit }) => {
  const { data, submittedAt, webhookDelivered, webhookStatus, warning } = result;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Success Notification Banner */}
      <div className="bg-emerald-50 border border-emerald-200 px-6 py-4 rounded-2xl flex items-center gap-3.5 shadow-lg shadow-emerald-900/5">
        <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full shrink-0 animate-pulse"></div>
        <div>
          <h3 id="success-message-heading" className="text-sm sm:text-base font-bold text-emerald-900">
            Form Successfully Submitted.
          </h3>
          <p className="text-xs text-emerald-700 mt-0.5">
            Student details have been validated and transmitted to the n8n webhook workflow.
          </p>
        </div>
      </div>

      {/* Webhook Dispatch Status Badge */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-wide uppercase text-[10px] text-slate-400">
                n8n Webhook Stream
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  webhookDelivered
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {webhookDelivered ? 'Dispatched' : 'Buffered'}
              </span>
            </div>
            <p className="text-slate-300 font-mono text-[11px] truncate max-w-xs sm:max-w-sm mt-0.5">
              .../webhook/dc06aaa1-8bbf-4fff-b8c8-9da025deb2f0
            </p>
          </div>
        </div>
        <div className="text-right sm:text-right shrink-0">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">
            Timestamp
          </span>
          <span className="text-slate-300 text-[11px] font-mono">
            {new Date(submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>

      {warning && (
        <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-800 p-3.5 rounded-2xl">
          <span className="font-semibold">Note:</span> {warning}
        </div>
      )}

      {/* Submitted Details Summary Card */}
      <div className="rounded-3xl bg-slate-50 border border-slate-100 p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Student Record Summary
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100/80 text-emerald-800">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Verified
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div className="space-y-1">
            <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-1.5">
              <User className="h-3 w-3 text-slate-400" />
              Full Name
            </dt>
            <dd className="font-semibold text-slate-800 break-words text-base">{data.fullName}</dd>
          </div>

          <div className="space-y-1">
            <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-1.5">
              <Mail className="h-3 w-3 text-slate-400" />
              Email Address
            </dt>
            <dd className="font-semibold text-slate-800 break-all text-sm">{data.email}</dd>
          </div>

          <div className="space-y-1">
            <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-1.5">
              <Phone className="h-3 w-3 text-slate-400" />
              Phone Number
            </dt>
            <dd className="font-semibold text-slate-800">{data.phoneNumber}</dd>
          </div>

          <div className="space-y-1">
            <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-1.5">
              <Calendar className="h-3 w-3 text-slate-400" />
              Age
            </dt>
            <dd className="font-semibold text-slate-800">{data.age} years old</dd>
          </div>

          <div className="space-y-1 sm:col-span-2 pt-1 border-t border-slate-200/60">
            <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-blue-500" />
              Semester Marks
            </dt>
            <dd className="font-bold text-slate-900 text-lg flex items-center gap-2">
              <span className="text-blue-600">{data.semesterMarks}%</span>
              <span className="text-xs font-medium text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                {Number(data.semesterMarks) >= 40 ? 'Passing Standing' : 'Academic Review'}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          id="edit-details-button"
          onClick={onEdit}
          className="flex-1 py-3.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-[0.15em] rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <Edit3 className="h-4 w-4" />
          <span>Edit Details</span>
        </button>

        <button
          type="button"
          id="submit-another-button"
          onClick={onReset}
          className="flex-1 py-3.5 px-5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-[0.15em] rounded-2xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Submit Another Response</span>
        </button>
      </div>
    </motion.div>
  );
};
