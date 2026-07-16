// src/pages/JobDetail.js
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Card,
  Button,
  Badge,
  Modal,
  Form,
  Alert,
} from "react-bootstrap";
import API from "../api";
import { useApp } from "../context/AppContext";
import useApplicationController from "../controllers/useApplicationController";

/**
 * JobDetail (View Layer)
 * Sequence Diagram 4.4 – Apply Job
 *
 * This is the VIEW only.
 * All controller logic is delegated to useApplicationController.
 */
export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useApp();

  const [job, setJob] = useState(null);
  const [applied, setApplied] = useState(false);

  // Fetch job details
  useEffect(() => {
    API.get(`/jobs/${id}`).then((res) => setJob(res.data));
  }, [id]);

  // Check if already applied (for button state)
  useEffect(() => {
    if (String(user?.roleId) === "3") {
      API.get(`/applications?jobId=${id}&seekerId=${user.id}`)
        .then((res) => setApplied(res.data.length > 0));
    }
  }, [id, user]);

  // ApplicationController
  const {
    showModal,
    cvUrl,
    setCvUrl,
    loading,
    error,
    applyJob,      // ← theo diagram: applyJob
    cancelApply,
    submitApply,
  } = useApplicationController({ job, user });

  const handleSubmit = async (e) => {
    const success = await submitApply(e);
    if (success) setApplied(true);
  };

  if (!job) return <p className="text-center mt-5">Loading...</p>;

  // Block viewing if job is not approved (unless admin or the recruiter who owns it)
  if (job.status !== "Approved") {
    const isAdmin = String(user?.roleId) === "1";
    const isOwner = String(user?.roleId) === "2" && String(job.recruiterId) === String(user?.id);
    if (!isAdmin && !isOwner) {
      return (
        <Container className="mt-5 text-center">
          <h3 className="text-danger">Job Not Available</h3>
          <p>This job is pending approval or has been rejected.</p>
          <Button onClick={() => navigate("/jobs")}>Back to Jobs</Button>
        </Container>
      );
    }
  }

  return (
    <Container className="mt-4">
      <Card className="shadow-lg">
        <Card.Body>
          <h3>{job.title}</h3>
          <Badge bg="success">{job.status}</Badge>

          <p><b>Company:</b> {job.company}</p>
          <p><b>Position:</b> {job.position}</p>
          <p><b>Salary:</b> ${job.salary}</p>
          <p><b>Quantity:</b> {job.quantity}</p>
          <p><b>Location:</b> {job.location}</p>
          <p><b>Address:</b> {job.address || "N/A"}</p>

          <hr />
          <p><b>Description:</b> {job.description}</p>
          <p><b>Requirement:</b> {job.requirement}</p>

          {/* Only Job Seeker (roleId = 3) can apply */}
          {String(user?.roleId) === "3" && (
            <Button
              disabled={applied}
              onClick={applyJob}           // ← gọi applyJob theo diagram
            >
              {applied ? "Already Applied" : "Apply Now"}
            </Button>
          )}

          <Button
            className="ms-2"
            variant="outline-dark"
            onClick={() => navigate("/jobs")}
          >
            Back
          </Button>
        </Card.Body>
      </Card>

      {/* Apply Modal */}
      <Modal show={showModal} onHide={cancelApply} centered>
        <Modal.Header closeButton>
          <Modal.Title>Apply for {job.title}</Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}

            <Form.Group className="mb-3">
              <Form.Label><b>CV Link / URL</b></Form.Label>
              <Form.Control
                type="text"
                placeholder="Paste your CV link (Google Drive, OneDrive…)"
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
              />
              <Form.Text className="text-muted">
                Please provide a link to your CV.
              </Form.Text>
            </Form.Group>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="outline-secondary" onClick={cancelApply}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? "Submitting…" : "Apply"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}