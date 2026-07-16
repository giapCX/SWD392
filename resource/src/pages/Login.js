import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Card, Form, Button } from "react-bootstrap";
import API from "../api";
import { useApp } from "../context/AppContext";

export default function Login() {
  const { setUser } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    const res = await API.get(`/accounts?email=${email}&passwordHash=${password}`);
    if (res.data.length) {
      setUser(res.data[0]);
      navigate("/jobs");
    } else alert("Login failed");
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Card className="p-5 border-0" style={{ width: 450 }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-2 text-gradient">Welcome Back</h2>
          <p className="text-muted">Sign in to find your dream job</p>
        </div>
        <Form>
          <Form.Group className="mb-4">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              size="lg"
              placeholder="Enter your email"
              onChange={(e) => setEmail(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              size="lg"
              placeholder="Enter your password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </Form.Group>
          <Button size="lg" className="w-100 mt-2 py-3 btn-primary" onClick={handleLogin}>
            Sign In
          </Button>
          
          <div className="d-flex justify-content-between mt-4 px-2">
            <a href="/register" className="text-decoration-none small text-primary fw-bold hover-glow">Create Account</a>
            <a href="/reset-password" className="text-decoration-none small text-muted hover-glow">Forgot Password?</a>
          </div>
        </Form>
      </Card>
    </Container>
  );
}
