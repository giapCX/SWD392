// src/pages/Notifications.js
import { useEffect, useState } from "react";
import API from "../api";
import { useApp } from "../context/AppContext";
import { Container, Card, Modal, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function Notifications() {
  const { user } = useApp();
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      API.get(`/notifications?userId=${user.id}`).then((res) =>
        setData(res.data)
      );
    }
  }, [user]);

  const open = (n) => {
    setSelected(n);

    // Mark as read
    if (n.status === "unread") {
      API.patch(`/notifications/${n.id}`, { status: "read" });
    }
  };

  const handleAction = () => {
    if (!selected) return;

    switch (selected.type) {
      case "APPLY":
      case "RESULT":
      case "WITHDRAW":           // ← Hỗ trợ thông báo hủy đơn
        navigate("/history");
        break;

      case "JOB_CREATE":
        navigate("/admin");
        break;

      case "JOB_APPROVED":
        navigate("/recruiter");
        break;

      default:
        navigate("/jobs");
    }

    setSelected(null);
  };

  return (
    <Container className="mt-4">
      <h3>Notifications</h3>

      {data.length === 0 ? (
        <p className="text-muted">Bạn chưa có thông báo nào.</p>
      ) : (
        data.map((n) => (
          <Card
            key={n.id}
            className="mb-2 shadow"
            onClick={() => open(n)}
            style={{ cursor: "pointer" }}
          >
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>{n.message}</div>
                {n.status === "unread" && <span className="text-danger">🔴</span>}
              </div>
            </Card.Body>
          </Card>
        ))
      )}

      {/* Modal chi tiết thông báo */}
      <Modal show={!!selected} onHide={() => setSelected(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Notification</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <p>{selected?.message}</p>
          {selected?.type === "WITHDRAW" && (
            <p className="text-muted small">
              Ứng viên đã hủy đơn ứng tuyển.
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setSelected(null)}>
            Close
          </Button>

          <Button variant="primary" onClick={handleAction}>
            Go to Action
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}