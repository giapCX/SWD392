import { Navbar, Nav, Button, Container } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Header() {
  const { user, setUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    setUser(null);
    navigate("/");
  };

  return (
    <Navbar variant="dark" expand="lg" sticky="top" className="py-3 shadow-sm" style={{ background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(20px)' }}>
      <Container>
        <Navbar.Brand onClick={() => navigate("/")} style={{ cursor: 'pointer', fontSize: '1.8rem', fontWeight: '800' }}>
          <span style={{ color: '#a5b4fc' }}>Good</span>Job
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          {user && (
            <Nav className="ms-auto align-items-center">
              <Nav.Link active={location.pathname === '/jobs'} onClick={() => navigate("/jobs")}>Explore Jobs</Nav.Link>
              <Nav.Link active={location.pathname === '/history'} onClick={() => navigate("/history")}>My Applications</Nav.Link>
              <Nav.Link active={location.pathname === '/notifications'} onClick={() => navigate("/notifications")}>Notifications</Nav.Link>

              {String(user.roleId) === "2" && (
                <Nav.Link active={location.pathname === '/recruiter'} onClick={() => navigate("/recruiter")}>Recruiter Dashboard</Nav.Link>
              )}

              {String(user.roleId) === "1" && (
                <Nav.Link active={location.pathname === '/admin'} onClick={() => navigate("/admin")}>Admin Panel</Nav.Link>
              )}
              
              <Nav.Link active={location.pathname === '/profile'} onClick={() => navigate("/profile")}>Profile</Nav.Link>

              <Button className="ms-lg-4 mt-3 mt-lg-0 rounded-pill px-4 fw-bold" variant="outline-danger" onClick={logout}>
                Logout
              </Button>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
