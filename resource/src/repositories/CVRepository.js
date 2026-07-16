import API from "../api";

/**
 * CVRepository
 * Sequence Diagram 4.4 – Database layer for CV
 *
 * Responsibilities:
 *   saveCV(CV)  → INSERT CV into database → return success
 *   getCVBySeeker(seekerId) → query existing CV
 */
const CVRepository = {
  /**
   * INSERT CV into the database.
   * Called by ApplicationService after validation passes.
   *
   * @param {Object} cvData
   * @param {number} cvData.seekerId
   * @param {number} cvData.jobId
   * @param {string} cvData.cvUrl      - Link to CV (Google Drive, OneDrive…)
   * @param {string} cvData.fileName   - Human-readable label
   * @param {string} cvData.uploadedAt - ISO timestamp
   * @returns {Promise<Object>} Saved CV record from database
   */
  async saveCV(cvData) {
    const res = await API.post("/cvs", cvData);
    return res.data; // success → CV saved
  },

  /**
   * Query latest CV uploaded by a seeker (used for pre-fill or checks).
   *
   * @param {number} seekerId
   * @returns {Promise<Object|null>}
   */
  async getCVBySeeker(seekerId) {
    const res = await API.get(`/cvs?seekerId=${seekerId}`);
    const cvs = res.data;
    if (!cvs || cvs.length === 0) return null;
    return cvs[cvs.length - 1]; // most recent
  },
};

export default CVRepository;
