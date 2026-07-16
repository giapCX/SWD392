import API from "../api";

/**
 * ApplicationRepository
 * Sequence Diagram 4.4 – Database layer for Application
 *
 * Responsibilities:
 *   isDuplicate(jobId, seekerId)    → query database to detect duplicate
 *   saveApplication(jobId, userId)  → INSERT application → return success
 */
const ApplicationRepository = {
  /**
   * Check if a seeker has already applied to this job.
   * Called BEFORE saveApplication to enforce the "Duplicate application" exception.
   *
   * @param {number} jobId
   * @param {number} seekerId
   * @returns {Promise<boolean>} true if a duplicate exists
   */
  async isDuplicate(jobId, seekerId) {
    const res = await API.get(
      `/applications?jobId=${jobId}&seekerId=${seekerId}`
    );
    return res.data.length > 0; // true → DUPLICATE_APPLICATION error
  },

  /**
   * INSERT a new application record into the database.
   * Called by ApplicationService after CV is saved successfully.
   *
   * @param {number} jobId
   * @param {number} seekerId  (userId in diagram)
   * @returns {Promise<Object>} Saved application record
   */
  async saveApplication(jobId, seekerId) {
    const res = await API.post("/applications", {
      jobId,
      seekerId,
      status: "Pending",
    });
    return res.data; // success → application saved
  },

  /**
   * Fetch all applications for a given seeker (used in ApplicationHistory page).
   *
   * @param {number} seekerId
   * @returns {Promise<Object[]>}
   */
  async getBySeeker(seekerId) {
    const res = await API.get(`/applications?seekerId=${seekerId}`);
    return res.data;
  },
};

export default ApplicationRepository;
