// src/pages/JobSearch.js
import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Form, InputGroup } from "react-bootstrap";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function JobSearch() {
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [recommendedIds, setRecommendedIds] = useState([]);
    const { user } = useApp();

    // Filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [location, setLocation] = useState("");
    const [position, setPosition] = useState("");
    const [minSalary, setMinSalary] = useState("");

    const navigate = useNavigate();

    // Load jobs and recommendations
    useEffect(() => {
        API.get("/jobs?status=Approved").then((res) => {
            setJobs(res.data);
            setFilteredJobs(res.data);
        });

        if (user && String(user.roleId) === "3") {
            API.get(`/job_recommendation_caches?userId=${user.id}`).then((res) => {
                if (res.data.length > 0) {
                    setRecommendedIds(res.data[0].recommendedJobIds || []);
                }
            });
        }
    }, [user]);

    // ==================== FILTER LOGIC - ĐÃ TỐI ƯU THEO DB ====================
    useEffect(() => {
        let result = [...jobs];

        // 1. Search theo từ khóa (title, company, position, requirement)
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase().trim();
            result = result.filter((job) => {
                return (
                    (job.title && job.title.toLowerCase().includes(term)) ||
                    (job.company && job.company.toLowerCase().includes(term)) ||
                    (job.position && job.position.toLowerCase().includes(term)) ||
                    (job.requirement && job.requirement.toLowerCase().includes(term))
                );
            });
        }

        // 2. Filter theo Location (hỗ trợ cả "Hanoi" và "HN", "HCM")
        if (location) {
            result = result.filter((job) => {
                const jobLoc = (job.location || "").toLowerCase();
                const filterLoc = location.toLowerCase();
                return jobLoc === filterLoc ||
                    (filterLoc === "hanoi" && (jobLoc === "hn" || jobLoc === "hanoi")) ||
                    (filterLoc === "hcm" && (jobLoc === "ho chi minh" || jobLoc === "hcm"));
            });
        }

        // 3. Filter theo Position
        if (position) {
            result = result.filter((job) =>
                (job.position || "").toLowerCase() === position.toLowerCase()
            );
        }

        // 4. Filter theo Salary (chuyển string thành number)
        if (minSalary) {
            result = result.filter((job) => {
                const salaryNum = parseInt(job.salary) || 0;
                return salaryNum >= parseInt(minSalary);
            });
        }

        setFilteredJobs(result);
    }, [searchTerm, location, position, minSalary, jobs]);

    return (
        <Container fluid className="p-0">
            {/* Hero Section */}
            <div className="py-5 mb-4" style={{ 
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
                <Container>
                    <Row className="justify-content-center text-center">
                        <Col md={8} lg={6}>
                            <h1 className="display-5 fw-bold mb-3" style={{ background: 'linear-gradient(135deg, #a5b4fc, #c4b5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                Find Your Next Dream Job
                            </h1>
                            <p className="text-muted mb-4 fs-5">
                                Discover thousands of job opportunities with top companies.
                            </p>
                            {/* Search Bar lớn */}
                            <InputGroup className="shadow-sm" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                                <Form.Control
                                    placeholder="Search jobs, companies, positions..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    size="lg"
                                    className="border-0 bg-white text-dark"
                                    style={{ padding: '1rem 1.5rem', backgroundColor: 'rgba(255, 255, 255, 0.9) !important' }}
                                />
                                <Button variant="primary" size="lg" className="px-4 fw-bold">
                                    Search
                                </Button>
                            </InputGroup>
                        </Col>
                    </Row>
                </Container>
            </div>

            <Container fluid className="mt-4">
                <Row>
                    {/* Sidebar Filters */}
                    <Col md={3}>
                        <Card className="shadow-sm sticky-top border-0" style={{ top: "20px" }}>
                            <Card.Body>
                                <h5 className="mb-4 text-gradient">Filter</h5>

                                <Form.Group className="mb-4">
                                    <Form.Label className="fw-bold text-muted small">Location</Form.Label>
                                    <Form.Select value={location} onChange={(e) => setLocation(e.target.value)}>
                                        <option value="">All Locations</option>
                                        <option value="Hanoi">Hanoi</option>
                                        <option value="HN">HN</option>
                                        <option value="HCM">HCM</option>
                                        <option value="Ho Chi Minh">Ho Chi Minh</option>
                                        <option value="Remote">Remote</option>
                                    </Form.Select>
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label className="fw-bold text-muted small">Position</Form.Label>
                                    <Form.Select value={position} onChange={(e) => setPosition(e.target.value)}>
                                        <option value="">All Positions</option>
                                        <option value="Junior">Junior</option>
                                        <option value="Middle">Middle</option>
                                        <option value="Senior">Senior</option>
                                    </Form.Select>
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label className="fw-bold text-muted small">Minimum Salary</Form.Label>
                                    <Form.Select value={minSalary} onChange={(e) => setMinSalary(e.target.value)}>
                                        <option value="">Any Salary</option>
                                        <option value="800">≥ $800</option>
                                        <option value="1000">≥ $1,000</option>
                                        <option value="1200">≥ $1,200</option>
                                        <option value="1500">≥ $1,500</option>
                                        <option value="2000">≥ $2,000</option>
                                    </Form.Select>
                                </Form.Group>

                                <Button
                                    variant="outline-danger"
                                    className="w-100 fw-bold"
                                    onClick={() => {
                                        setSearchTerm("");
                                        setLocation("");
                                        setPosition("");
                                        setMinSalary("");
                                    }}
                                >
                                    Clear Filters
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Results */}
                    <Col md={9}>
                        <h5 className="mb-4 text-gradient">Result ({filteredJobs.length})</h5>

                        {filteredJobs.length === 0 ? (
                            <Card className="text-center p-5 border-0">
                                <p className="text-muted fs-5">No jobs found matching your criteria.</p>
                            </Card>
                        ) : (
                            filteredJobs.map((job) => (
                                <Card key={job.id} className="mb-3 shadow-sm border-0">
                                    <Card.Body className="p-4">
                                        <Row className="align-items-center">
                                            <Col>
                                                <h5 className="mb-2">
                                                    {job.title} 
                                                    {recommendedIds.includes(job.id) && <span className="badge bg-warning ms-2" style={{color: '#854d0e !important'}}>⭐ Recommended for You</span>}
                                                </h5>
                                                <p className="text-primary fw-bold mb-2 fs-5">{job.company}</p>
                                                <div className="d-flex gap-3 mb-2 text-muted">
                                                    <span><i className="bi bi-briefcase"></i> {job.position}</span>
                                                    <span><i className="bi bi-geo-alt"></i> {job.location}</span>
                                                    <span className="text-success fw-bold"><i className="bi bi-cash"></i> ${job.salary}</span>
                                                </div>
                                                {job.requirement && (
                                                    <p className="text-muted small mt-2 pt-2 border-top border-secondary">
                                                        Requirement: {job.requirement}
                                                    </p>
                                                )}
                                            </Col>
                                            <Col xs="auto">
                                                <Button
                                                    className="btn-primary fw-bold px-4 py-2 rounded-pill"
                                                    onClick={() => navigate(`/job/${job.id}`)}
                                                >
                                                    View Detail
                                                </Button>
                                            </Col>
                                        </Row>
                                    </Card.Body>
                                </Card>
                            ))
                        )}
                    </Col>
                </Row>
            </Container>
        </Container>
    );
}