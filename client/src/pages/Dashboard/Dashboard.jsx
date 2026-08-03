import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getPatientHistory } from '../../services/patientService';
import { getAllDoctorReports, updateReportVerification } from '../../services/doctorService';
import './Dashboard.css';

function Dashboard() {
  const { isDark } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [patientStats, setPatientStats] = useState({ total: 0, verified: 0, pending: 0 });
  const [loadingPatient, setLoadingPatient] = useState(false);

  const [doctorReports, setDoctorReports] = useState([]);
  const [loadingDoctor, setLoadingDoctor] = useState(false);
  const [doctorError, setDoctorError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const isDoctor = user?.role === 'doctor';

  useEffect(() => {
    let mounted = true;

    if (!isDoctor) {
      setLoadingPatient(true);
      getPatientHistory()
        .then((reports) => {
          if (!mounted) return;
          const total = reports.length;
          const verified = reports.filter((r) => Boolean(r.is_verified)).length;
          const pending = total - verified;
          setPatientStats({ total, verified, pending });
        })
        .catch(() => {})
        .finally(() => {
          if (mounted) setLoadingPatient(false);
        });
    } else {
      setLoadingDoctor(true);
      getAllDoctorReports()
        .then((data) => {
          if (!mounted) return;
          setDoctorReports(data);
        })
        .catch((err) => {
          if (!mounted) return;
          setDoctorError(err.message);
        })
        .finally(() => {
          if (mounted) setLoadingDoctor(false);
        });
    }

    return () => {
      mounted = false;
    };
  }, [isDoctor]);

  const handleToggleVerify = async (reportId, currentStatus) => {
    setUpdatingId(reportId);
    try {
      const nextStatus = !currentStatus;
      await updateReportVerification(reportId, nextStatus);
      setDoctorReports((prev) =>
        prev.map((r) => (r.pr_id === reportId ? { ...r, is_verified: nextStatus ? 1 : 0 } : r))
      );
    } catch (err) {
      alert(err.message || 'Failed to update verification status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`dashboard-page min-h-screen ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-10 md:px-6">
        <div className={`rounded-3xl border p-6 md:p-8 ${isDark ? 'border-slate-800 bg-slate-900/90 shadow-2xl' : 'border-slate-200 bg-white shadow-xl'}`}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">Dashboard</h1>
              <p className={`mt-1 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Welcome back to MediConnect.
              </p>
            </div>
          </div>

          {!isDoctor ? (


            <div className="mt-8 space-y-6 border-t pt-6 border-slate-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">Your Health Assessment Summary</h2>
                  <p className="text-xs text-slate-400">Track report status and doctor verification.</p>
                </div>
                <Link
                  to="/history"
                  className="rounded-xl border border-blue-500/40 bg-blue-500/10 px-4 py-2 text-xs font-bold text-blue-400 hover:bg-blue-500/20 transition"
                >
                  View Full History →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 md:gap-4">
                <div className={`rounded-2xl border p-4 text-center ${isDark ? 'border-slate-800 bg-slate-800/30' : 'border-slate-200 bg-slate-50'}`}>
                  <p className="text-xs font-semibold uppercase text-slate-400">Total Reports</p>
                  <p className="mt-1 text-2xl font-bold text-blue-500">{loadingPatient ? '-' : patientStats.total}</p>
                </div>
                <div className={`rounded-2xl border p-4 text-center ${isDark ? 'border-emerald-500/20 bg-emerald-950/10' : 'border-emerald-200 bg-emerald-50/50'}`}>
                  <p className="text-xs font-semibold uppercase text-emerald-500">Verified by Doctor</p>
                  <p className="mt-1 text-2xl font-bold text-emerald-400">{loadingPatient ? '-' : patientStats.verified}</p>
                </div>
                <div className={`rounded-2xl border p-4 text-center ${isDark ? 'border-amber-500/20 bg-amber-950/10' : 'border-amber-200 bg-amber-50/50'}`}>
                  <p className="text-xs font-semibold uppercase text-amber-500">Pending Review</p>
                  <p className="mt-1 text-2xl font-bold text-amber-400">{loadingPatient ? '-' : patientStats.pending}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/assessment"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition"
                >
                  + Start New Assessment
                </Link>
                <Link
                  to="/history"
                  className="rounded-xl border border-blue-500/30 px-5 py-3 text-sm font-semibold text-blue-400 hover:bg-blue-500/10 transition"
                >
                  Review Past History & Status
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 space-y-6 border-t pt-6 border-slate-800/50">
              <div>
                <h2 className="text-lg font-bold">Doctor Review Portal</h2>
                <p className="text-xs text-slate-400">Review patient assessment reports and verify clinical findings.</p>
              </div>

              {loadingDoctor ? (
                <p className="py-6 text-sm text-slate-400">Loading patient reports...</p>
              ) : null}

              {doctorError ? (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{doctorError}</p>
              ) : null}

              {!loadingDoctor && !doctorError ? (
                doctorReports.length === 0 ? (
                  <p className="py-6 text-sm text-slate-400">No patient reports found in the system.</p>
                ) : (
                  <div className="space-y-3">
                    {doctorReports.map((reportItem) => {
                      const isVerified = Boolean(reportItem.is_verified);
                      const isUpdating = updatingId === reportItem.pr_id;
                      const reportData = reportItem.report || {};
                      return (
                        <div
                          key={reportItem.pr_id}
                          className={`rounded-2xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                            isDark ? 'border-slate-800 bg-slate-800/40' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-blue-400">Report #{reportItem.pr_id}</span>
                              <span className="text-xs text-slate-400">• {reportItem.patient_name || reportItem.email}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                                  isVerified
                                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                    : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                }`}
                              >
                                {isVerified ? '✓ Verified' : '⏳ Pending'}
                              </span>
                            </div>
                            <p className="mt-1 text-xs capitalize text-slate-300">
                              Category: <strong>{reportData.category || 'General'}</strong> | Risk Level: <strong>{reportData.riskLevel || 'N/A'}</strong> | Score: {reportData.totalScore ?? '-'}
                            </p>
                          </div>

                          <button
                            disabled={isUpdating}
                            onClick={() => handleToggleVerify(reportItem.pr_id, isVerified)}
                            className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition shadow-sm ${
                              isVerified
                                ? 'border border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/20'
                            }`}
                          >
                            {isUpdating ? 'Updating...' : isVerified ? 'Mark as Unverified' : '✓ Verify Report'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : null}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Dashboard;

