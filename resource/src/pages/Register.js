import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Card, Form, Button, Alert, Row, Col } from "react-bootstrap";
import API from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    fullName: "",
    email: "", 
    password: "", 
    confirmPassword: "",
    roleId: "3" 
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    // Validate Passwords
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      // Check if email exists
      const checkRes = await API.get(`/accounts?email=${formData.email}`);
      if (checkRes.data.length > 0) {
        setError("Email already exists! Please use a different one.");
        setLoading(false);
        return;
      }

      const accountId = Date.now().toString();
      
      // Create Account (Master Data Table)
      await API.post("/accounts", {
        id: accountId,
        email: formData.email,
        passwordHash: formData.password, // Plain for mockup purposes
        roleId: formData.roleId,
        status: "ACTIVE",
        createdAt: new Date().toISOString()
      });

      // Create Profile Extension
      await API.post("/user_profiles", {
        id: accountId,
        userId: accountId,
        fullName: formData.fullName,
        phone: "",
        avatarUrl: ""
      });

      alert("Registration successful! Welcome to GoodJob.");
      navigate("/");
    } catch (err) {
      setError("An error occurred during registration. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center py-5" style={{ minHeight: '100vh' }}>
      <Card className="border-0" style={{ width: 500 }}>
        <div className="p-4 p-md-5">
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-2 text-gradient">
              Join GoodJob
            </h2>
            <p className="text-muted">Create an account to start your journey.</p>
          </div>

          {error && <Alert variant="danger" className="border-0 shadow-sm">{error}</Alert>}
          
          <Form onSubmit={handleRegister}>
            <Form.Group className="mb-3">
              <Form.Label>Full Name <span className="text-danger">*</span></Form.Label>
              <Form.Control 
                type="text" 
                placeholder="John Doe" 
                required 
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email Address <span className="text-danger">*</span></Form.Label>
              <Form.Control 
                type="email" 
                placeholder="name@example.com" 
                required 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Password <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="password" 
                    placeholder="Enter password" 
                    required 
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})} 
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Confirm <span className="text-danger">*</span></Form.Label>
                  <Form.Control 
                    type="password" 
                    placeholder="Re-enter password" 
                    required 
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} 
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-4">
              <Form.Label>I am a... <span className="text-danger">*</span></Form.Label>
              <Form.Select 
                value={formData.roleId}
                onChange={(e) => setFormData({...formData, roleId: e.target.value})}
              >
                <option value="3">Job Seeker (Looking for a job)</option>
                <option value="2">Recruiter (Hiring talent)</option>
              </Form.Select>
            </Form.Group>

            <Button 
              type="submit" 
              className="btn-primary w-100 py-3 fw-bold mt-2" 
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </Button>

            <div className="text-center mt-4">
              <p className="text-muted small">
                Already have an account? <Link to="/" className="text-decoration-none fw-bold text-primary hover-glow">Sign In here</Link>
              </p>
            </div>
          </Form>
        </div>
      </Card>
    </Container>
  );
}
