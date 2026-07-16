import { useEffect, useState } from "react";
import { Container, Card, Button, Badge, Form, Modal, Alert } from "react-bootstrap";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ApplicationService from "../services/ApplicationService";

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();
  const { user } = useApp();

  const [selectedJobIds, setSelectedJobIds] = useState([]);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [cvUrl, setCvUrl] = useState("");
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    API.get("/jobs?status=Approved").then((res) => setJobs(res.data));
  }, []);

  const toggleSelectJob = (id) => {
    setSelectedJobIds((prev) =>
      prev.includes(id) ? prev.filter((jId) => jId !== id) : [...prev, id]
    );
  };

  const handleBulkApply = async (e) => {
    e.preventDefault();
    if (!cvUrl.trim()) {
      alert("Please enter your CV link");
      return;
    }

    setIsApplying(true);
    let successCount = 0;

    for (const id of selectedJobIds) {
      const job = jobs.find((j) => j.id === id);
      try {
        await ApplicationService.apply({
          jobId: job.id,
          seekerId: user.id,
          cvUrl: cvUrl.trim(),
          cvName: `CV_${user?.email}_${job.title}`,
          job,
          user,
        });
        successCount++;
      } catch (err) {
        console.error(`Failed to apply for ${job.title}:`, err.message);
      }
    }

    setIsApplying(false);
    setShowApplyModal(false);
    alert(`Applied successfully to ${successCount} jobs!`);
    setSelectedJobIds([]);
    navigate("/jobs"); // Just to refresh or stay
  };

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Job List</h3>
        {String(user?.roleId) === "3" && selectedJobIds.length > 0 && (
          <Button variant="primary" onClick={() => setShowApplyModal(true)}>
            Apply Selected ({selectedJobIds.length})
          </Button>
        )}
      </div>

      {jobs.map((job) => (
        <Card key={job.id} className="mb-3 shadow">
          <Card.Body>
            <div className="d-flex justify-content-between">
              <h5>{job.title}</h5>
              {String(user?.roleId) === "3" && (
                <Form.Check
                  type="checkbox"
                  label="Select to Apply"
                  checked={selectedJobIds.includes(job.id)}
                  onChange={() => toggleSelectJob(job.id)}
                />
              )}
            </div>

            <p><b>Company:</b> {job.company}</p>
            <p><b>Position:</b> {job.position}</p>
            <p><b>Salary:</b> ${job.salary}</p>
            <p><b>Location:</b> {job.location}</p>

            <Badge bg="success">{job.status}</Badge>

            <div className="mt-2">
              <Button size="sm" onClick={() => navigate(`/job/${job.id}`)}>
                View Detail
              </Button>
            </div>
          </Card.Body>
        </Card>
      ))}

      {/* Apply Modal */}
      <Modal show={showApplyModal} onHide={() => setShowApplyModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Bulk Apply ({selectedJobIds.length} jobs)</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleBulkApply}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label><b>CV Link / URL</b></Form.Label>
              <Form.Control
                type="text"
                placeholder="Paste your CV link..."
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowApplyModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isApplying}>
              {isApplying ? "Submitting..." : "Apply All"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
