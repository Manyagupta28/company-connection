import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

const STAGES = ['applied', 'shortlisted', 'interviewing', 'offered', 'rejected'];

export default function JobApplicantsPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get(`/applications/job/${jobId}`)
      .then((res) => {
        setJob(res.data.job);
        setApplications(res.data.applications || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [jobId]);

  const updateStage = async (appId, status, recruiterNotes) => {
    try {
      await api.patch(`/applications/${appId}/stage`, { status, recruiterNotes });
      toast.success(`Stage updated to ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <DashboardLayout title={job ? `Applicants: ${job.title}` : 'Job Applicants'} subtitle="Review candidates and update hiring stages">
      {loading ? (
        <LoadingSpinner />
      ) : applications.length === 0 ? (
        <p className="text-slate-400">No applications received for this job yet.</p>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-start gap-3">
                <div>
                  <h3 className="font-semibold">{app.studentId?.name}</h3>
                  <p className="text-xs text-slate-400">
                    {app.studentId?.email} • CGPA: {app.studentProfile?.marks?.cgpa || 'N/A'} • Grad Year: {app.studentProfile?.graduationYear || 'N/A'}
                  </p>
                  <p className="text-xs text-indigo-300 mt-1">
                    Skills: {(app.studentProfile?.skills || []).join(', ') || 'Not listed'}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              {app.coverNote && <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">{app.coverNote}</p>}

              <div className="flex flex-wrap items-center gap-2 pt-2">
                {STAGES.map((stage) => (
                  <button
                    key={stage}
                    onClick={() => updateStage(app._id, stage, app.recruiterNotes)}
                    className={`px-3 py-1 rounded-lg text-xs capitalize border ${
                      app.status === stage
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
                {app.resumeId?._id && (
                  <a
                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/students/resumes/${app.resumeId._id}/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto text-xs text-cyan-400 hover:underline"
                  >
                    Download Resume ({app.resumeId.fileName})
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

