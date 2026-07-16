import { useEffect, useState } from "react";
import API from "../api";
import { Container, Card, Button, Tabs, Tab } from "react-bootstrap";

export default function AdminDashboard() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  const load = () => {
    API.get("/jobs").then((res) => setJobs(res.data));
    API.get("/companies").then((res) => setCompanies(res.data));
    API.get("/job_categories").then((res) => setCategories(res.data));
    API.get("/feedbacks").then((res) => setFeedbacks(res.data));
  };

  useEffect(() => {
    load();
  }, []);

  const handleJob = async (job, status) => {
    await API.patch(`/jobs/${job.id}`, { status });
    await API.post("/notifications", {
      userId: job.recruiterId,
      message: `Your job "${job.title}" has been ${status}`,
      status: "unread",
    });
    load();
  };

  const handleCompany = async (company, status) => {
    await API.patch(`/companies/${company.id}`, { status });
    load();
  };

  const deleteCompany = async (id) => {
    if (window.confirm("Are you sure you want to delete this company?")) {
      await API.delete(`/companies/${id}`);
      load();
    }
  };

  const deleteCategory = async (id) => {
    await API.delete(`/job_categories/${id}`);
    load();
  };

  const addCategory = async () => {
    const name = window.prompt("Enter new category name:");
    if (name) {
      await API.post("/job_categories", { id: Date.now().toString(), name });
      load();
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-gradient">Admin Dashboard</h2>
      </div>
      
      <Tabs defaultActiveKey="jobs" className="mb-4">
        <Tab eventKey="jobs" title="Approve Jobs">
          {jobs.length === 0 && <p>No jobs found.</p>}
          {jobs.map((job) => (
            <Card key={job.id} className="mb-3 shadow-sm">
              <Card.Body>
                <h5>{job.title}</h5>
                <p className="text-muted mb-2">{job.company}</p>
                <p>Status: <strong className={job.status === "Approved" ? "text-success" : job.status === "Rejected" ? "text-danger" : "text-warning"}>{job.status}</strong></p>

                {job.status === "Pending" && (
                  <>
                    <Button variant="success" onClick={() => handleJob(job, "Approved")}>Approve</Button>
                    <Button className="ms-2" variant="danger" onClick={() => handleJob(job, "Rejected")}>Reject</Button>
                  </>
                )}
              </Card.Body>
            </Card>
          ))}
        </Tab>

        <Tab eventKey="companies" title="Manage Companies">
          {companies.length === 0 && <p>No companies found.</p>}
          {companies.map((comp) => (
            <Card key={comp.id} className="mb-3 shadow-sm">
              <Card.Body>
                <div className="d-flex align-items-center mb-2">
                  {comp.logoUrl && <img src={comp.logoUrl} alt="logo" style={{width: 40, height: 40, marginRight: 15, borderRadius: 5}} />}
                  <h5 className="mb-0">{comp.name}</h5>
                </div>
                <p className="mb-2">{comp.description}</p>
                <p>Status: <strong className={comp.status === "Blocked" ? "text-danger" : "text-success"}>{comp.status || "Active"}</strong></p>

                {comp.status !== "Approved" && comp.status !== "Active" && (
                  <Button variant="success" onClick={() => handleCompany(comp, "Active")}>Approve</Button>
                )}
                {comp.status !== "Blocked" && (
                  <Button className="ms-2" variant="warning" onClick={() => handleCompany(comp, "Blocked")}>Block</Button>
                )}
                <Button className="ms-2" variant="danger" onClick={() => deleteCompany(comp.id)}>Delete</Button>
              </Card.Body>
            </Card>
          ))}
        </Tab>

        <Tab eventKey="categories" title="System Data (Categories)">
          <Button variant="primary" className="mb-3 mt-3" onClick={addCategory}>+ Add Category</Button>
          {categories.length === 0 && <p>No categories found.</p>}
          <ul className="list-group mb-4">
            {categories.map((cat) => (
              <li key={cat.id} className="list-group-item d-flex justify-content-between align-items-center">
                {cat.name}
                <Button variant="outline-danger" size="sm" onClick={() => deleteCategory(cat.id)}>Delete</Button>
              </li>
            ))}
          </ul>
        </Tab>

        <Tab eventKey="feedbacks" title="Review Feedback">
          {feedbacks.length === 0 && <p className="mt-3">No feedback found.</p>}
          <div className="mt-3">
            {feedbacks.map((fb) => (
              <Card key={fb.id} className="mb-3 shadow-sm border-0">
                <Card.Body>
                  <p className="mb-1"><strong>User ID:</strong> {fb.userId} | <strong>Rating:</strong> {fb.rating}/5</p>
                  <p className="mb-0"><strong>Content:</strong> {fb.content}</p>
                </Card.Body>
              </Card>
            ))}
          </div>
        </Tab>
      </Tabs>
    </Container>
  );
}
