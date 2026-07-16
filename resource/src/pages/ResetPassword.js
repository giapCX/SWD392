import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Card, Form, Button, Alert } from "react-bootstrap";
import API from "../api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [account, setAccount] = useState(null);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    const res = await API.get(`/accounts?email=${email}`);
    if (res.data.length > 0) {
      setAccount(res.data[0]);
      setStep(2); // In a real app, send email here
      alert("Mock: OTP has been sent to your email. (Just enter any OTP like 123456)");
    } else {
      setError("Email not found.");
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    if (otp === "123456") {
      try {
        await API.patch(`/accounts/${account.id}`, { passwordHash: newPassword });
        alert("Password updated successfully.");
        navigate("/");
      } catch (err) {
        setError("Failed to update password.");
      }
    } else {
      setError("Invalid OTP. Use 123456.");
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Card className="p-5 border-0" style={{ width: 450 }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-2 text-gradient">Reset Password</h2>
          <p className="text-muted">Recover access to your account.</p>
        </div>
        
        {error && <Alert variant="danger" className="border-0 shadow-sm">{error}</Alert>}
        
        {step === 1 ? (
          <Form onSubmit={handleSendOTP}>
            <Form.Group className="mb-4">
              <Form.Label>Email Address</Form.Label>
              <Form.Control type="email" placeholder="name@example.com" required onChange={(e) => setEmail(e.target.value)} />
            </Form.Group>
            <Button type="submit" className="btn-primary w-100 py-3 fw-bold">Send OTP</Button>
          </Form>
        ) : (
          <Form onSubmit={handleReset}>
            <Form.Group className="mb-3">
              <Form.Label>OTP Code</Form.Label>
              <Form.Control type="text" placeholder="123456" required onChange={(e) => setOtp(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>New Password</Form.Label>
              <Form.Control type="password" placeholder="Enter new password" required onChange={(e) => setNewPassword(e.target.value)} />
            </Form.Group>
            <Button type="submit" className="btn-primary w-100 py-3 fw-bold">Update Password</Button>
          </Form>
        )}
        
        <div className="text-center mt-4">
          <Link to="/" className="text-decoration-none fw-bold text-muted hover-glow">Back to Login</Link>
        </div>
      </Card>
    </Container>
  );
}
