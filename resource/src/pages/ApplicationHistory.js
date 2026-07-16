// src/pages/ApplicationHistory.js
import { useEffect, useState } from "react";
import API from "../api";
import { useApp } from "../context/AppContext";
import { Container, Card, Button, Badge } from "react-bootstrap";

export default function ApplicationHistory() {
  const { user } = useApp();
  const [apps, setApps] = useState([]);

  const load = async () => {
    try {
      const res = await API.get(`/applications?seekerId=${user.id}&_expand=job`);
      setApps(res.data);
    } catch (error) {
      console.error("Error loading applications:", error);
    }
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  // ================= HỦY ĐƠN ỨNG TUYỂN =================
  const handleWithdraw = async (appId, jobTitle) => {
    if (!window.confirm(`Bạn có chắc chắn muốn hủy đơn ứng tuyển cho công việc "${jobTitle}" không?`)) {
      return;
    }

    try {
      await API.patch(`/applications/${appId}`, {
        status: "Withdrawn",
        withdrawnAt: new Date().toISOString()
      });

      alert("Đã hủy đơn ứng tuyển thành công!");
      load(); // Tải lại danh sách
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi hủy đơn. Vui lòng thử lại sau!");
    }
  };

  return (
    <Container className="mt-4">
      <h3>My Applications</h3>

      {apps.length === 0 ? (
        <p className="text-muted">Bạn chưa ứng tuyển công việc nào.</p>
      ) : (
        apps.map((app) => (
          <Card key={app.id} className="mb-3 shadow">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h5>{app.job?.title || `Job #${app.jobId}`}</h5>
                  <p className="mb-1">
                    <b>Company:</b> {app.job?.company || "N/A"}
                  </p>
                  <p className="mb-1">
                    <b>Position:</b> {app.job?.position || "N/A"}
                  </p>
                </div>

                <Badge
                  bg={
                    app.status === "Pending" ? "warning" :
                      app.status === "Accepted" ? "success" :
                        app.status === "Rejected" ? "danger" :
                          app.status === "Withdrawn" ? "secondary" : "info"
                  }
                >
                  {app.status === "Withdrawn" ? "Withdrawn" : app.status}
                </Badge>
              </div>

              {/* Chỉ hiển thị nút hủy khi đơn đang Pending */}
              {app.status === "Pending" && (
                <div className="mt-3">
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleWithdraw(app.id, app.job?.title || "công việc này")}
                  >
                    Hủy đơn ứng tuyển
                  </Button>
                </div>
              )}

              {app.status === "Withdrawn" && (
                <p className="text-muted mt-2 mb-0">
                  <small>Đã hủy lúc: {new Date(app.withdrawnAt).toLocaleString()}</small>
                </p>
              )}
            </Card.Body>
          </Card>
        ))
      )}
    </Container>
  );
}