import React, { useEffect, useState } from "react";
import { collection, updateDoc, doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebaseConfig";

const AdminDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all requests in real-time
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "requests"),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setRequests(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading requests:", err);
        setError("Failed to load requests");
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, "requests", id), { status });
      alert(`Request ${status}!`);
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Error updating request status.");
    }
  };

  return (
   <div
  style={{
    minHeight: "100vh",
    width: "100vw",
    backgroundColor: "#f9fafb",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "2rem",
    boxSizing: "border-box",
    overflowX: "hidden",
  }}
>
  <div
    style={{
      flex: 1,
      maxWidth: "1200px",
      backgroundColor: "white",
      borderRadius: "16px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
      padding: "2rem",
      margin: "0 auto",
    }}
  >
    <h2
      style={{
        textAlign: "center",
        marginBottom: "1.5rem",
        fontWeight: "600",
        color: "#111827",
      }}
    >
      Admin Approval Panel
    </h2>


        {loading ? (
          <p style={{ textAlign: "center" }}>Loading requests...</p>
        ) : error ? (
          <p style={{ color: "red", textAlign: "center" }}>{error}</p>
        ) : requests.length === 0 ? (
          <p style={{ textAlign: "center", color: "#6b7280" }}>No requests found.</p>
        ) : (
          <div
            style={{
              overflowX: "auto",
              width: "100%",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                borderSpacing: 0,
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: "#f3f4f6",
                    textAlign: "left",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  <th style={thStyle}>Engineer ID</th>
                  <th style={thStyle}>Material</th>
                  <th style={thStyle}>Quantity</th>
                  <th style={thStyle}>Station</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req, index) => (
                  <tr
                    key={req.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? "#ffffff" : "#f9fafb",
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    <td style={tdStyle}>{req.engineerId}</td>
                    <td style={tdStyle}>{req.material}</td>
                    <td style={tdStyle}>{req.quantity}</td>
                    <td style={tdStyle}>{req.station}</td>
                    <td
                      style={{
                        ...tdStyle,
                        color:
                          req.status === "approved"
                            ? "#10B981"
                            : req.status === "rejected"
                            ? "#EF4444"
                            : "#F59E0B",
                        fontWeight: "500",
                        textTransform: "capitalize",
                      }}
                    >
                      {req.status}
                    </td>
                    <td style={tdStyle}>
                      {req.status === "pending" ? (
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            onClick={() => handleUpdateStatus(req.id, "approved")}
                            style={approveBtn}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(req.id, "rejected")}
                            style={rejectBtn}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span>{req.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// 🎨 Reusable Styles
const thStyle = {
  padding: "12px 16px",
  borderBottom: "2px solid #e5e7eb",
};

const tdStyle = {
  padding: "12px 16px",
  fontSize: "15px",
  color: "#374151",
};

const approveBtn = {
  backgroundColor: "#10B981",
  color: "white",
  border: "none",
  padding: "8px 14px",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: "500",
  transition: "0.2s",
};

const rejectBtn = {
  backgroundColor: "#EF4444",
  color: "white",
  border: "none",
  padding: "8px 14px",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: "500",
  transition: "0.2s",
};

export default AdminDashboard;
