import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useTheme } from '../../context/ThemeContext';
import { getPatientHistory } from '../../services/patientService';

function History() {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reports, setReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadHistory() {
      try {
        const data = await getPatientHistory();
        if (!mounted) return;
        setReports(data);
        if (data.length > 0) {
          setSelectedReportId(data[0].pr_id);
        }
      } catch (err) {
        if (!mounted) return;
        setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      mounted = false;
    };
  }, []);

  const selectedReport = useMemo(
    () => reports.find((report) => report.pr_id === selectedReportId) || null,
    [reports, selectedReportId]
  );

  const stats = useMemo(() => {
    const total = reports.length;
    const verified = reports.filter((r) => Boolean(r.is_verified)).length;
    const pending = total - verified;
    return { total, verified, pending };
  }, [reports]);

  const result = selectedReport?.report;

  const getRiskBadge = (risk) => {
    const r = (risk || '').toLowerCase();
    if (r.includes('high') || r.includes('urgent') || r.includes('emergency')) {
      return 'bg-red-500/10 text-red-500 border-red-500/30';
    }
    if (r.includes('mod') || r.includes('medium')) {
      return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
    }
    return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6">
        <div className={`rounded-3xl border p-6 md:p-8 ${isDark ? 'border-slate-800 bg-slate-900/90 shadow-2xl' : 'border-slate-200 bg-white shadow-xl'}`}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">Report History & Verification</h1>
              <p className={`mt-1 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Review your previous AI health assessment reports and doctor verification status.
              </p>
            </div>
            <Link
              to="/assessment"
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-500/20"
            >
              + New Assessment
            </Link>
          </div>

          {!loading && !error && reports.length > 0 ? (
            <div className="mt-6 grid grid-cols-3 gap-3 md:gap-4">
              <div className={`rounded-2xl border p-4 text-center ${isDark ? 'border-slate-800 bg-slate-800/50' : 'border-slate-200 bg-slate-50'}`}>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Reports</p>
                <p className="mt-1 text-2xl font-bold text-blue-500">{stats.total}</p>
              </div>
              <div className={`rounded-2xl border p-4 text-center ${isDark ? 'border-slate-800 bg-emerald-950/20 border-emerald-500/20' : 'border-emerald-200 bg-emerald-50/50'}`}>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Doctor Verified</p>
                <p className="mt-1 text-2xl font-bold text-emerald-500">{stats.verified}</p>
              </div>
              <div className={`rounded-2xl border p-4 text-center ${isDark ? 'border-slate-800 bg-amber-950/20 border-amber-500/20' : 'border-amber-200 bg-amber-50/50'}`}>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Pending Review</p>
                <p className="mt-1 text-2xl font-bold text-amber-500">{stats.pending}</p>
              </div>
            </div>
          ) : null}

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Loading assessment history...
            </div>
          ) : null}

          {error ? (
            <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
              {error}
            </div>
          ) : null}

          {!loading && !error ? (
            reports.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed p-10 text-center border-slate-700">
                <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-3 text-lg font-semibold">No Past Reports</h3>
                <p className={`mt-1 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  You haven't submitted any health assessments yet.
                </p>
                <Link
                  to="/assessment"
                  className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition"
                >
                  Start Assessment Now
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 md:grid-cols-12">
                {/* Left sidebar: Reports List */}
                <div className="space-y-3 md:col-span-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Report</p>
                  {reports.map((item) => {
                    const active = item.pr_id === selectedReportId;
                    const isVerified = Boolean(item.is_verified);
                    return (
                      <button
                        key={item.pr_id}
                        onClick={() => setSelectedReportId(item.pr_id)}
                        className={`w-full rounded-2xl border p-4 text-left transition ${
                          active
                            ? 'border-blue-500 bg-blue-600/10 ring-2 ring-blue-500/30'
                            : isDark
                              ? 'border-slate-800 bg-slate-800/40 hover:border-slate-700 hover:bg-slate-800/80'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-blue-500">Report #{item.pr_id}</span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                              isVerified
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            }`}
                          >
                            {isVerified ? (
                              <>
                                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Verified
                              </>
                            ) : (
                              <>
                                <svg className="h-3 w-3 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Pending
                              </>
                            )}
                          </span>
                        </div>

                        <p className="mt-2 text-xs font-medium capitalize opacity-90">
                          Category: {item.report?.category || 'General'}
                        </p>
                        {item.created_at ? (
                          <p className="mt-1 text-[11px] opacity-60">
                            {formatDate(item.created_at)}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Right panel: Report Detail */}
                <div className={`rounded-2xl border p-6 md:col-span-8 ${isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-50'}`}>
                  {selectedReport ? (
                    <div className="space-y-6">
                      {/* Doctor Verification Status Card */}
                      <div
                        className={`rounded-2xl border p-4 flex items-start gap-3 ${
                          selectedReport.is_verified
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {selectedReport.is_verified ? (
                            <svg className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                          ) : (
                            <svg className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-sm">
                            {selectedReport.is_verified
                              ? 'Verified by Licensed Doctor'
                              : 'Pending Doctor Verification'}
                          </h3>
                          <p className="mt-0.5 text-xs opacity-90">
                            {selectedReport.is_verified
                              ? 'This assessment report has been reviewed and verified by a medical doctor.'
                              : 'This report was generated using AI assessment tools and is awaiting final medical verification from a doctor.'}
                          </p>
                        </div>
                      </div>

                      {/* Header Details */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 border-slate-700/50">
                        <div>
                          <h2 className="text-xl font-bold">Assessment Report #{selectedReport.pr_id}</h2>
                          {selectedReport.created_at ? (
                            <p className="text-xs text-slate-400 mt-0.5">
                              Submitted on {formatDate(selectedReport.created_at)}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">Risk Level:</span>
                          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${getRiskBadge(result?.riskLevel)}`}>
                            {result?.riskLevel || 'Unknown'}
                          </span>
                        </div>
                      </div>

                      {/* Overview Metadata Cards */}
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                        <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-800/40' : 'border-slate-200 bg-white'}`}>
                          <p className="text-[11px] font-semibold uppercase text-slate-400">Category</p>
                          <p className="mt-1 text-sm font-semibold capitalize">{result?.category || '-'}</p>
                        </div>
                        <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-800/40' : 'border-slate-200 bg-white'}`}>
                          <p className="text-[11px] font-semibold uppercase text-slate-400">Total Score</p>
                          <p className="mt-1 text-sm font-semibold">{result?.totalScore ?? '-'}</p>
                        </div>
                        <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-800/40' : 'border-slate-200 bg-white'}`}>
                          <p className="text-[11px] font-semibold uppercase text-slate-400">Verification Status</p>
                          <p className={`mt-1 text-sm font-semibold ${selectedReport.is_verified ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {selectedReport.is_verified ? 'Verified' : 'Pending'}
                          </p>
                        </div>
                      </div>

                      {/* Recommendation */}
                      {result?.recommendation ? (
                        <div className={`rounded-2xl border p-4 ${isDark ? 'border-slate-800 bg-slate-800/50' : 'border-slate-200 bg-white'}`}>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400">Clinical Recommendation</h3>
                          <p className="mt-1.5 text-sm font-medium leading-relaxed">{result.recommendation}</p>
                        </div>
                      ) : null}

                      {/* AI Summary */}
                      {result?.summary ? (
                        <div className={`rounded-2xl border p-4 ${isDark ? 'border-slate-800 bg-slate-800/50' : 'border-slate-200 bg-white'}`}>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                            Assessment Summary ({result.summaryLanguage?.toUpperCase() || 'EN'})
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-slate-300">{result.summary}</p>
                        </div>
                      ) : null}

                      {/* Question Response Breakdown */}
                      {Array.isArray(result?.responseDetails) && result.responseDetails.length > 0 ? (
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Response Breakdown</h3>
                          <div className="space-y-2.5">
                            {result.responseDetails.map((entry, index) => (
                              <div
                                key={`${entry.questionId}-${index}`}
                                className={`rounded-xl border p-3 text-sm ${isDark ? 'border-slate-800 bg-slate-800/30' : 'border-slate-200 bg-white'}`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-medium text-xs md:text-sm">
                                    <span className="text-blue-500 font-bold mr-1">{index + 1}.</span>
                                    {entry.questionText}
                                  </p>
                                  {entry.redFlag ? (
                                    <span className="shrink-0 rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400 border border-red-500/30">
                                      Red Flag
                                    </span>
                                  ) : null}
                                </div>
                                <div className="mt-2 flex items-center justify-between text-xs text-slate-400 border-t pt-2 border-slate-800">
                                  <span>Answer: <strong className="text-slate-200 font-semibold">{entry.selectedOptionText}</strong></span>
                                  <span>Score: {entry.score}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <p className="py-12 text-center text-sm text-slate-400">Select a report from the list to view full details.</p>
                  )}
                </div>
              </div>
            )
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default History;

