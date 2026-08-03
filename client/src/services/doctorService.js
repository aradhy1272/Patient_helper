import api from './api';

export async function getAllDoctorReports() {
  try {
    const response = await api.get('/doctor/reports');
    return response.data.reports || [];
  } catch (error) {
    throw new Error(error?.response?.data?.message || 'Unable to fetch patient reports.');
  }
}

export async function updateReportVerification(reportId, isVerified) {
  try {
    const response = await api.put(`/doctor/reports/${reportId}/verify`, {
      is_verified: isVerified,
    });
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || 'Failed to update verification status.');
  }
}

export default {
  getAllDoctorReports,
  updateReportVerification,
};
