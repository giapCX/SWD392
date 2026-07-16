import { useEffect, useState } from "react";
import API from "../api";
import { Container, Card, Button, Form, Modal } from "react-bootstrap";
import { useApp } from "../context/AppContext";

export default function RecruiterDashboard() {
  const { user } = useApp();

  const [jobs, setJobs] = useState([]);
  const [show, setShow] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [form, setForm] = useState({
    title: "",
    company: "",
    quantity: "",
    position: "",
    requirement: "",
    salary: "",
    location: "",
  });

  // ================= LOAD JOB =================
  const load = () => {
    API.get(`/jobs?recruiterId=${user.id}`).then((res) => setJobs(res.data));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  // ================= OPEN FORM =================
  const openAdd = () => {
    setEditingJob(null);
    setForm({
      title: "",
      company: company?.name || user.email,
      quantity: "",
      position: "",
      requirement: "",
      salary: "",
      location: "",
    });
    setShow(true);
  };

  const openEdit = (job) => {
    setEditingJob(job);
    setForm(job);
    setShow(true);
  };

  // ================= SAVE JOB =================
  const handleSave = async () => {
    if (editingJob) {
      // UPDATE
      await API.put(`/jobs/${editingJob.id}`, {
        ...form,
        recruiterId: user.id,
        company: company?.name || user.email,
        companyId: company?.id || null,
        status: "Pending", // edit lại phải duyệt lại
      });
    } else {
      // CREATE
      await API.post("/jobs", {
        ...form,
        recruiterId: user.id,
        company: company?.name || user.email,
        companyId: company?.id || null,
        status: "Pending",
      });

      // 🔥 notification cho admin
      await API.post("/notifications", {
        userId: 1, // admin
        message: `${user.email} created a new job`,
        status: "unread",
      });
    }

    setShow(false);
    load();
  };

  // ================= DELETE =================
  const deleteJob = async (id) => {
    await API.delete(`/jobs/${id}`);
    load();
  };

  // ================= HANDLE APPLICATION =================
  const handleApplication = async (app, status) => {
    await API.patch(`/applications/${app.id}`, { status });

    // 🔥 notification cho seeker
    await API.post("/notifications", {
      userId: app.seekerId,
      message: `Your application has been ${status}`,
      status: "unread",
    });

    load();
  };

  // ================= COMPANY PROFILE =================
  const [company, setCompany] = useState(null);
  const [showCompany, setShowCompany] = useState(false);
  const [companyForm, setCompanyForm] = useState({ name: "", description: "", logoUrl: "" });

  const loadCompany = async () => {
    const res = await API.get(`/companies?recruiterId=${user.id}`);
    if (res.data.length > 0) {
      setCompany(res.data[0]);
      setCompanyForm(res.data[0]);
    }
  };

  // ================= LOAD APPLICATIONS =================
  const [applications, setApplications] = useState([]);
  const loadApplications = async () => {
    // We get jobs first to know which ones belong to this recruiter
    const resJobs = await API.get(`/jobs?recruiterId=${user.id}`);
    const jobIds = resJobs.data.map(j => j.id);
    if (jobIds.length > 0) {
      // json-server doesn't support IN operator well via query, so we fetch all and filter
      const resApps = await API.get('/applications');
      const recruiterApps = resApps.data.filter(app => jobIds.includes(app.jobId));
      
      // Merge job titles
      const enrichedApps = recruiterApps.map(app => {
        const job = resJobs.data.find(j => j.id === app.jobId);
        return { ...app, jobTitle: job ? job.title : "Unknown Job" };
      });
      setApplications(enrichedApps);
    }
  };

  useEffect(() => {
    if (user) {
      load();
      loadCompany();
      loadApplications();
    }
  }, [user]);

  // ================= SAVE COMPANY =================
  const handleSaveCompany = async () => {
    if (company) {
      await API.put(`/companies/${company.id}`, { ...company, ...companyForm });
    } else {
      await API.post("/companies", { id: Date.now().toString(), recruiterId: user.id, ...companyForm });
      loadCompany();
    }
    setShowCompany(false);
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-gradient">Recruiter Dashboard</h2>
        <Button className="btn-primary rounded-pill px-4" onClick={() => setShowCompany(true)}>
          <i className="bi bi-building"></i> Manage Company
        </Button>
      </div>

      <div className="row">
        <div className="col-md-7">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="text-primary">Manage Jobs</h4>
            <Button className="btn-primary rounded-pill px-3" onClick={openAdd}>+ Add Job</Button>
          </div>

          {jobs.map((job) => (
            <Card key={job.id} className="mb-3 shadow-sm border-0">
              <Card.Body>
                <h5>{job.title}</h5>
                <p className="mb-1"><b>Company:</b> {job.company} | <b>Location:</b> {job.location}</p>
                <p className="mb-2"><b>Position:</b> {job.position} | <b>Salary:</b> ${job.salary}</p>
                <p>Status: <span className="badge bg-secondary">{job.status}</span></p>

                <Button variant="outline-primary" size="sm" onClick={() => openEdit(job)}>Edit</Button>
                <Button className="ms-2" variant="outline-danger" size="sm" onClick={() => deleteJob(job.id)}>Delete</Button>
              </Card.Body>
            </Card>
          ))}
        </div>

        <div className="col-md-5">
          <h4 className="mb-3">Manage Applications</h4>
          {applications.length === 0 ? <p className="text-muted">No applications yet.</p> : applications.map((app) => (
            <Card key={app.id} className="mb-3 shadow-sm border-0">
              <Card.Body>
                <h6>Job: {app.jobTitle}</h6>
                <p className="mb-1 text-muted small">Applicant ID: {app.seekerId}</p>
                <p className="mb-2">Status: <strong className={app.status === "Approved" ? "text-success" : app.status === "Rejected" ? "text-danger" : "text-warning"}>{app.status || "Pending"}</strong></p>
                
                {app.cvUrl && (
                  <a href={app.cvUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-info mb-3 d-block">
                    View CV Link
                  </a>
                )}

                {app.status === "PENDING" || app.status === "Pending" ? (
                  <div className="d-flex gap-2">
                    <Button variant="success" size="sm" onClick={() => { handleApplication(app, "Approved"); loadApplications(); }}>Accept</Button>
                    <Button variant="danger" size="sm" onClick={() => { handleApplication(app, "Rejected"); loadApplications(); }}>Reject</Button>
                  </div>
                ) : null}
              </Card.Body>
            </Card>
          ))}
        </div>
      </div>

      {/* ================= JOB MODAL ================= */}
      <Modal show={show} onHide={() => setShow(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingJob ? "Edit Job" : "Add Job"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            <Form.Control
              className="mb-2"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <Form.Control
              className="mb-2"
              placeholder="Quantity"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />

            <Form.Control
              className="mb-2"
              placeholder="Position"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
            />

            <Form.Control
              className="mb-2"
              placeholder="Requirement"
              value={form.requirement}
              onChange={(e) =>
                setForm({ ...form, requirement: e.target.value })
              }
            />

            <Form.Control
              className="mb-2"
              placeholder="Salary"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
            />

            <Form.Control
              className="mb-2"
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShow(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save</Button>
        </Modal.Footer>
      </Modal>

      {/* ================= COMPANY MODAL ================= */}
      <Modal show={showCompany} onHide={() => setShowCompany(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Manage Company Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Company Name</Form.Label>
              <Form.Control
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea" rows={3}
                value={companyForm.description}
                onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Logo URL</Form.Label>
              <Form.Control
                value={companyForm.logoUrl}
                onChange={(e) => setCompanyForm({ ...companyForm, logoUrl: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCompany(false)}>Cancel</Button>
          <Button onClick={handleSaveCompany}>Save Profile</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
