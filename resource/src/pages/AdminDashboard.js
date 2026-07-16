import { useEffect, useState } from "react";
import API from "../api";
import { Container, Card, Button, Tabs, Tab } from "react-bootstrap";

export default function AdminDashboard() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [skills, setSkills] = useState([]);
  const [seekers, setSeekers] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedSeeker, setSelectedSeeker] = useState("");

  const load = () => {
    API.get("/jobs").then((res) => setJobs(res.data));
    API.get("/companies").then((res) => setCompanies(res.data));
    API.get("/job_categories").then((res) => setCategories(res.data));
    API.get("/feedbacks").then((res) => setFeedbacks(res.data));
    API.get("/skills").then((res) => setSkills(res.data));
    API.get("/accounts?roleId=3").then((res) => setSeekers(res.data));
    API.get("/user_profiles").then((res) => setProfiles(res.data));
    API.get("/job_recommendation_caches").then((res) => setRecommendations(res.data));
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

  const deleteSkill = async (id) => {
    await API.delete(`/skills/${id}`);
    load();
  };

  const addSkill = async () => {
    const name = window.prompt("Enter new skill name:");
    if (name) {
      await API.post("/skills", { id: Date.now().toString(), name });
      load();
    }
  };

  const getSeekerSkills = (seekerId) => {
    const profile = profiles.find(p => p.userId === seekerId);
    if (!profile || !profile.skills) return [];
    return skills.filter(s => profile.skills.includes(s.id));
  };

  const getMatchingJobs = (seekerSkills) => {
    if (!seekerSkills || seekerSkills.length === 0) return [];
    return jobs.filter(job => {
      const text = (job.title + " " + job.description).toLowerCase();
      return seekerSkills.some(s => text.includes(s.name.toLowerCase()));
    });
  };

  const saveRecommendation = async (seekerId, matchingJobs) => {
    const jobIds = matchingJobs.map(j => j.id);
    const existing = recommendations.find(r => r.userId === seekerId);
    if (existing) {
      await API.put(`/job_recommendation_caches/${existing.id}`, {
        ...existing,
        recommendedJobIds: jobIds,
        updatedAt: new Date().toISOString()
      });
    } else {
      await API.post("/job_recommendation_caches", {
        id: Date.now().toString(),
        userId: seekerId,
        recommendedJobIds: jobIds,
        updatedAt: new Date().toISOString()
      });
    }
    alert("Recommendations saved for seeker!");
    load();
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

        <Tab eventKey="skills" title="Manage Skills">
          <Button variant="primary" className="mb-3 mt-3" onClick={addSkill}>+ Add Skill</Button>
          {skills.length === 0 && <p>No skills found.</p>}
          <ul className="list-group mb-4">
            {skills.map((skill) => (
              <li key={skill.id} className="list-group-item d-flex justify-content-between align-items-center">
                {skill.name}
                <Button variant="outline-danger" size="sm" onClick={() => deleteSkill(skill.id)}>Delete</Button>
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

        <Tab eventKey="matching" title="Seeker Matching">
          <div className="mt-4">
            <h5 className="mb-3">Select Seeker to Match Jobs</h5>
            <select 
              className="form-select mb-4" 
              value={selectedSeeker} 
              onChange={(e) => setSelectedSeeker(e.target.value)}
            >
              <option value="">-- Select a Seeker --</option>
              {seekers.map(s => {
                const p = profiles.find(pr => pr.userId === s.id);
                return <option key={s.id} value={s.id}>{p?.fullName || s.email} ({s.email})</option>;
              })}
            </select>

            {selectedSeeker && (
              <div>
                {(() => {
                  const seekerSkills = getSeekerSkills(selectedSeeker);
                  const matchingJobs = getMatchingJobs(seekerSkills);
                  
                  return (
                    <>
                      <div className="mb-3">
                        <strong>Seeker Skills: </strong> 
                        {seekerSkills.length > 0 
                          ? seekerSkills.map(s => <span key={s.id} className="badge bg-info me-1">{s.name}</span>)
                          : <span className="text-muted">No skills added by this seeker.</span>
                        }
                      </div>

                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6>Matching Jobs ({matchingJobs.length})</h6>
                        <Button 
                          variant="success" 
                          disabled={matchingJobs.length === 0}
                          onClick={() => saveRecommendation(selectedSeeker, matchingJobs)}
                        >
                          Send Recommendations
                        </Button>
                      </div>

                      {matchingJobs.length === 0 && <p className="text-muted">No jobs match this seeker's skills.</p>}
                      
                      {matchingJobs.map(job => (
                        <Card key={job.id} className="mb-2 shadow-sm border-0">
                          <Card.Body className="py-2">
                            <strong>{job.title}</strong> at {job.company}
                            <div className="text-muted small">{job.description}</div>
                          </Card.Body>
                        </Card>
                      ))}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </Tab>
      </Tabs>
    </Container>
  );
}
