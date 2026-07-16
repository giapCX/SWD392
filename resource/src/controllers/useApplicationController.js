// src/controllers/useApplicationController.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ApplicationService from "../services/ApplicationService";

/**
 * ApplicationController
 * Sequence Diagram 4.4 – Apply Job
 */
export default function useApplicationController({ job, user }) {
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [cvUrl, setCvUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── 1. Job Seeker → applyJob(jobId, CV) ─────────────────────────────
  const applyJob = () => {
    setError("");
    setCvUrl("");
    setShowModal(true);
  };

  // ── Alternative Flow: Job Seeker cancels application ───────────────
  const cancelApply = () => {
    setShowModal(false);
    setCvUrl("");
    setError("");
  };

  // ── Submit Form → ApplicationController calls Service ───────────────
  const submitApply = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // ── ApplicationController → ApplicationService.apply(request) ──
      await ApplicationService.apply({
        jobId: job.id,
        seekerId: user.id,
        cvUrl: cvUrl.trim(),
        cvName: `CV_${user.email}_${job.title}`,
        job,
        user,
      });

      // ── [Apply success] ─────────────────────────────────────────────
      setShowModal(false);
      alert("Application submitted successfully!");
      navigate("/history");
      return true;

    } catch (err) {
      // ── Exceptions ──────────────────────────────────────────────────
      if (err.message === "CV_MISSING") {
        setError("Please upload CV");
      }
      else if (err.message === "DUPLICATE_APPLICATION") {
        setError("Application already submitted");
      }
      else {
        setError("Something went wrong. Please try again.");
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    showModal,
    cvUrl,
    setCvUrl,
    loading,
    error,
    applyJob,      // Job Seeker starts the flow
    cancelApply,   // Alternative Flow
    submitApply,   // Main flow trigger
  };
}