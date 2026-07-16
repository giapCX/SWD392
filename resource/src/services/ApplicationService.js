import CVRepository from "../repositories/CVRepository";
import ApplicationRepository from "../repositories/ApplicationRepository";
import API from "../api";

/**
 * ApplicationService
 * Sequence Diagram 4.4 – Service layer orchestrating the Apply Job flow
 *
 * Flow:
 *   apply(request)
 *     ① Validate CV present            → [Exception] CV_MISSING
 *     ② isDuplicate(jobId, seekerId)   → [Exception] DUPLICATE_APPLICATION
 *     ③ CVRepository.saveCV(CV)        → INSERT CV      → success ("CV saved")
 *     ④ ApplicationRepository
 *          .saveApplication(jobId,uid) → INSERT application → success
 *     ⑤ Notify recruiter
 *     ⑥ return { cv, application }     → success
 */
const ApplicationService = {
  /**
   * Main apply-job use case (called by ApplicationController).
   *
   * @param {Object} params
   * @param {number} params.jobId
   * @param {number} params.seekerId     - aka userId in diagram
   * @param {string} params.cvUrl        - Link/URL to the CV document
   * @param {string} params.cvName       - Display name for the CV
   * @param {Object} params.job          - Full job record (for notification)
   * @param {Object} params.user         - Current logged-in user (for notification)
   *
   * @throws {Error} "CV_MISSING"            – [Exception: CV not uploaded]
   * @throws {Error} "DUPLICATE_APPLICATION" – [Exception: Application already submitted]
   * @returns {Promise<{ cv: Object, application: Object }>}
   */
  async apply({ jobId, seekerId, cvUrl, cvName, job, user }) {
    // ─── Exception: CV not uploaded ─────────────────────────────────────────
    if (!cvUrl || cvUrl.trim() === "") {
      throw new Error("CV_MISSING");
    }

    // ─── Exception: Application already submitted ────────────────────────────
    const duplicate = await ApplicationRepository.isDuplicate(jobId, seekerId);
    if (duplicate) {
      throw new Error("DUPLICATE_APPLICATION");
    }

    // ─── Step 3: saveCV(CV) → INSERT CV → "CV saved" ────────────────────────
    const cv = await CVRepository.saveCV({
      seekerId,
      jobId,
      cvUrl: cvUrl.trim(),
      fileName: cvName || `CV_${user?.email}_${job?.title}`,
      uploadedAt: new Date().toISOString(),
    });
    // At this point: CV saved ✓

    // ─── Step 4: saveApplication(jobId, userId) → INSERT application ─────────
    const application = await ApplicationRepository.saveApplication(
      jobId,
      seekerId
    );
    // At this point: application saved ✓

    // ─── Step 5: Notify recruiter ─────────────────────────────────────────────
    if (job?.recruiterId) {
      await API.post("/notifications", {
        userId: job.recruiterId,
        message: `${user?.email} applied for ${job?.title}`,
        type: "APPLY",
        refId: job.id,
        status: "unread",
      });
    }

    // ─── Return success to ApplicationController ──────────────────────────────
    return { cv, application };
  },
};

export default ApplicationService;
