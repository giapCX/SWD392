import { useState, useEffect } from "react";
import { Container, Card, Form, Button, Alert, Row, Col, Spinner } from "react-bootstrap";
import API from "../api";
import { useApp } from "../context/AppContext";

export default function Profile() {
  const { user } = useApp();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  
  const [allSkills, setAllSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  // CV States
  const [cv, setCv] = useState(null);
  const [cvUrl, setCvUrl] = useState("");
  const [cvFileName, setCvFileName] = useState("");

  useEffect(() => {
    if (!user) return;
    fetchProfile();
    fetchCV();
    if (user.roleId === "3") {
      fetchSkills();
    }
  }, [user]);

  const fetchSkills = async () => {
    try {
      const res = await API.get("/skills");
      setAllSkills(res.data || []);
    } catch (e) { console.error(e); }
  };

  const fetchCV = async () => {
    try {
      const res = await API.get(`/cvs?uploaderId=${user.id}`);
      if (res.data && res.data.length > 0) {
        setCv(res.data[0]);
        setCvUrl(res.data[0].cloudUrl || "");
        setCvFileName(res.data[0].fileName || "");
      }
    } catch (e) { console.error(e); }
  };

  const fetchProfile = async () => {
    try {
      const res = await API.get(`/user_profiles?userId=${user.id}`);
      if (res.data && res.data.length > 0) {
        const userProfile = res.data[0];
        setProfile(userProfile);
        setFullName(userProfile.fullName || "");
        setPhone(userProfile.phone || "");
        setAvatarUrl(userProfile.avatarUrl || "");
        setSelectedSkills(userProfile.skills || []);
      }
    } catch (error) {
      console.error("Error fetching profile", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const profileData = {
        userId: user.id,
        fullName,
        phone,
        avatarUrl,
        skills: selectedSkills
      };

      if (profile) {
        await API.put(`/user_profiles/${profile.id}`, { ...profile, ...profileData });
      } else {
        await API.post(`/user_profiles`, { id: Date.now().toString(), ...profileData });
      }

      // Handle CV
      const cvData = {
        uploaderId: user.id,
        cloudUrl: cvUrl,
        fileName: cvFileName || "My_CV.pdf",
        uploadedAt: new Date().toISOString()
      };
      if (cv) {
        await API.put(`/cvs/${cv.id}`, { ...cv, ...cvData });
      } else if (cvUrl) {
        await API.post(`/cvs`, { id: Date.now().toString(), ...cvData });
      }

      setMessage({ type: "success", text: "Profile and CV updated successfully!" });
    } catch (error) {
      console.error("Error saving profile", error);
      setMessage({ type: "danger", text: "Failed to update profile. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <Container className="py-5" style={{ minHeight: '80vh' }}>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow-lg border-0 glass-card">
            <Card.Body className="p-4 p-md-5">
              <div className="text-center mb-4">
                <h2 className="fw-bold text-gradient">My Profile</h2>
                <p className="text-muted">Manage your personal information and CV.</p>
              </div>
              <div className="text-center mb-4">
                {avatarUrl && (
                  <div className="mb-3">
                    <img 
                      src={avatarUrl} 
                      alt="Avatar" 
                      className="rounded-circle shadow-sm"
                      style={{ width: "120px", height: "120px", objectFit: "cover" }}
                      onError={(e) => { e.target.src = "https://ui-avatars.com/api/?name=" + (fullName || user?.email || "User"); }}
                    />
                  </div>
                )}
                {!avatarUrl && (
                  <div className="mb-3">
                     <img 
                      src={`https://ui-avatars.com/api/?name=${fullName || user?.email || "User"}&background=random`}
                      alt="Avatar" 
                      className="rounded-circle shadow-sm"
                      style={{ width: "120px", height: "120px", objectFit: "cover" }}
                    />
                  </div>
                )}
              </div>

              {message.text && (
                <Alert variant={message.type} onClose={() => setMessage({ type: "", text: "" })} dismissible>
                  {message.text}
                </Alert>
              )}

              <Form onSubmit={handleSave}>
                <Form.Group className="mb-3">
                  <Form.Label className="text-muted small fw-bold">Email Address</Form.Label>
                  <Form.Control 
                    type="email" 
                    value={user?.email || ""} 
                    disabled 
                    style={{ borderRadius: '12px', backgroundColor: '#f8f9fa' }}
                  />
                  <Form.Text className="text-muted">
                    Email address cannot be changed.
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="text-muted small fw-bold">Full Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{ borderRadius: '12px' }}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="text-muted small fw-bold">Phone Number</Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ borderRadius: '12px' }}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label className="text-muted small fw-bold">Avatar URL</Form.Label>
                  <Form.Control 
                    type="url" 
                    placeholder="https://example.com/avatar.jpg"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    style={{ borderRadius: '12px' }}
                  />
                </Form.Group>

                {user?.roleId === "3" && (
                  <>
                    <hr className="my-4" />
                    <h5 className="fw-bold mb-3">My Skills</h5>
                    <Form.Group className="mb-4">
                      <Row>
                        {allSkills.map(skill => (
                          <Col xs={6} md={4} key={skill.id} className="mb-2">
                            <Form.Check 
                              type="checkbox"
                              id={`skill-${skill.id}`}
                              label={skill.name}
                              checked={selectedSkills.includes(skill.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedSkills([...selectedSkills, skill.id]);
                                } else {
                                  setSelectedSkills(selectedSkills.filter(id => id !== skill.id));
                                }
                              }}
                            />
                          </Col>
                        ))}
                      </Row>
                    </Form.Group>
                  </>
                )}

                <hr className="my-4" />
                <h5 className="fw-bold mb-3">CV Management</h5>

                <Form.Group className="mb-3">
                  <Form.Label className="text-muted small fw-bold">CV File Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="e.g. Frontend_Dev_CV.pdf"
                    value={cvFileName}
                    onChange={(e) => setCvFileName(e.target.value)}
                    style={{ borderRadius: '12px' }}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label className="text-muted small fw-bold">CV Cloud URL (Drive, Dropbox)</Form.Label>
                  <Form.Control 
                    type="url" 
                    placeholder="https://drive.google.com/..."
                    value={cvUrl}
                    onChange={(e) => setCvUrl(e.target.value)}
                    style={{ borderRadius: '12px' }}
                  />
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 py-3" 
                  style={{ borderRadius: '12px', fontSize: '1.1rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}
                  disabled={saving}
                >
                  {saving ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> : "Save Profile"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
