import React, { useState } from 'react';
import { StudentForm } from './components/StudentForm';
import { SuccessState } from './components/SuccessState';
import { StudentFormData, SubmissionResult } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [formDataCache, setFormDataCache] = useState<StudentFormData | undefined>(undefined);

  const handleSubmitSuccess = (result: SubmissionResult) => {
    setSubmissionResult(result);
    setFormDataCache(result.data);
  };

  const handleReset = () => {
    setSubmissionResult(null);
    setFormDataCache(undefined);
  };

  const handleEdit = () => {
    setSubmissionResult(null);
  };

  return (
    <main className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans selection:bg-blue-100 selection:text-blue-900 relative">
      {/* Floating Success Indicator Badge in Top Right (visible when submitted) */}
      <AnimatePresence>
        {submissionResult && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-5 right-5 z-50 bg-emerald-50 border border-emerald-200 px-5 py-3 rounded-2xl flex items-center gap-3 shadow-lg shadow-emerald-900/10"
          >
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <p className="text-xs sm:text-sm font-semibold text-emerald-800">
              Form Successfully Submitted
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Dual-Panel Modern Card */}
      <div className="w-full max-w-5xl bg-white rounded-3xl sm:rounded-[36px] lg:rounded-[40px] shadow-2xl shadow-slate-900/8 flex flex-col md:flex-row overflow-hidden border border-white">
        {/* Left Dark Sidebar Panel */}
        <aside className="md:w-5/12 lg:w-4/12 bg-slate-900 p-8 sm:p-10 lg:p-12 flex flex-col justify-between text-white relative">
          <div className="space-y-4">
            <div className="w-12 h-1 bg-blue-500 rounded-full" />
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              Student<br />Information
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Welcome to the academic registration system. When submitted, details are forwarded directly to the connected n8n webhook workflow.
            </p>
          </div>

          <div className="mt-8 md:mt-12 space-y-5">
            {/* Step 1 Marker */}
            <div className="flex items-center gap-4 text-slate-300">
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-blue-500/30 flex items-center justify-center text-sm font-bold text-blue-400 shrink-0">
                01
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-200 block">
                  Identity
                </span>
                <span className="text-[11px] text-slate-500">Name &amp; Contact</span>
              </div>
            </div>

            {/* Step 2 Marker */}
            <div className="flex items-center gap-4 text-slate-400">
              <div className="w-10 h-10 rounded-full border border-slate-800 bg-slate-900/60 flex items-center justify-center text-sm font-bold text-slate-400 shrink-0">
                02
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400 block">
                  Academic
                </span>
                <span className="text-[11px] text-slate-600">Age &amp; Semester Marks</span>
              </div>
            </div>

            {/* Webhook Stream Status */}
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>Webhook</span>
              <span className="flex items-center gap-1.5 text-blue-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                n8n Connected
              </span>
            </div>
          </div>
        </aside>

        {/* Right Form / Success Content Panel */}
        <div className="flex-1 p-6 sm:p-10 lg:p-14 bg-white flex flex-col justify-center">
          <div className="w-full max-w-lg mx-auto">
            {submissionResult ? (
              <SuccessState
                result={submissionResult}
                onReset={handleReset}
                onEdit={handleEdit}
              />
            ) : (
              <StudentForm
                onSubmitSuccess={handleSubmitSuccess}
                initialData={formDataCache}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
