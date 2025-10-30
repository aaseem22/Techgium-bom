import React, { useState, useEffect } from "react";
import BOMTreeView from "../components/BOMTreeView";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db, auth } from "../firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const EngineerDashboard = () => {
  const [user, setUser] = useState(null);
  const [requestText, setRequestText] = useState("");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatedEBOM, setGeneratedEBOM] = useState(null);
  const [generatedMBOM, setGeneratedMBOM] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await loadRequests(currentUser.uid);
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const loadRequests = async (uid) => {
    try {
      const q = query(
        collection(db, "requests"),
        where("engineerId", "==", uid),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRequests(data);
    } catch (err) {
      console.error("Error loading requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const generateBOM = async () => {
    if (!requestText.trim()) {
      alert("Please enter a valid product description first.");
      return;
    }

    setAiLoading(true);
    setGeneratedEBOM(null);
    setGeneratedMBOM(null);

    const modelId = "gemini-2.5-flash-lite";
    const apiKey = ""; // Replace with env var or config

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are an expert manufacturing engineer.
                    Based on this product description, generate two lists:
                    1️⃣ Engineering Bill of Materials (eBOM)
                    2️⃣ Manufacturing Bill of Materials (mBOM)
                    
                    Description: ${requestText}

                    Respond strictly in valid JSON format:
                    {
                      "eBOM": [{ "item": "...", "qty": "...", "spec": "..." }],
                      "mBOM": [{ "component": "...", "qty": "...", "process": "..." }]
                    }`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.5,
              topP: 0.9,
              maxOutputTokens: 1024,
            },
          }),
        }
      );

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("No response from Gemini API");

      const jsonStart = text.indexOf("{");
      const jsonEnd = text.lastIndexOf("}");
      const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1));

      setGeneratedEBOM(parsed.eBOM);
      setGeneratedMBOM(parsed.mBOM);
    } catch (error) {
      console.error("Error generating BOM:", error);
      alert("Failed to generate BOM. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!requestText.trim()) return alert("Please enter a request.");
    if (!user) return alert("User not logged in.");

    try {
      await addDoc(collection(db, "requests"), {
        engineerId: user.uid,
        requestText,
        status: "pending",
        createdAt: new Date().toISOString(),
        ebom: generatedEBOM || null,
        mbom: generatedMBOM || null,
      });

      alert("Request submitted successfully!");
      setRequestText("");
      setGeneratedEBOM(null);
      setGeneratedMBOM(null);
      await loadRequests(user.uid);
    } catch (error) {
      console.error("Error saving request:", error);
      alert("Failed to submit request.");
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
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.5rem",
          }}
        >
          <h2 style={{ fontWeight: "600", fontSize: "1.5rem", color: "#111827" }}>
            Engineer Dashboard
          </h2>
          <button
            onClick={() => navigate("/operator")}
            style={{
              backgroundColor: "#6366F1",
              color: "white",
              border: "none",
              padding: "10px 16px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "500",
              transition: "background 0.3s",
            }}
          >
            View Material Availability
          </button>
        </div>

        {/* Request Form */}
        <form onSubmit={handleSubmit}>
          <textarea
            value={requestText}
            onChange={(e) => setRequestText(e.target.value)}
            placeholder="Enter product or assembly description..."
            rows="4"
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              fontSize: "15px",
              color: "#111827",
              resize: "none",
            }}
          />
          <div style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={generateBOM}
              disabled={aiLoading}
              style={{
                backgroundColor: "#10B981",
                color: "white",
                border: "none",
                padding: "10px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "500",
              }}
            >
              {aiLoading ? "Generating..." : "Generate eBOM → mBOM"}
            </button>
            <button
              type="submit"
              style={{
                backgroundColor: "#3B82F6",
                color: "white",
                border: "none",
                padding: "10px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "500",
              }}
            >
              Submit Request
            </button>
          </div>
        </form>

        {/* AI Results */}
        {generatedEBOM && (
          <div style={{ marginTop: "20px" }}>
            <h3 style={{ color: "#111827", marginBottom: "8px", fontWeight: "600" }}>
              Generated eBOM
            </h3>
            <pre
              style={{
                background: "#f9fafb",
                padding: "12px",
                borderRadius: "8px",
                fontSize: "14px",
                overflowX: "auto",
                color: "#1f2937",
              }}
            >
              {JSON.stringify(generatedEBOM, null, 2)}
            </pre>

            <h3 style={{ color: "#111827", margin: "16px 0 8px", fontWeight: "600" }}>
              Generated mBOM
            </h3>
            <pre
              style={{
                background: "#f9fafb",
                padding: "12px",
                borderRadius: "8px",
                fontSize: "14px",
                overflowX: "auto",
                color: "#1f2937",
              }}
            >
              {JSON.stringify(generatedMBOM, null, 2)}
            </pre>
          </div>
        )}

        {/* Requests List */}
        <h3 style={{ marginTop: "30px", color: "#111827", fontWeight: "600" }}>
          My Requests
        </h3>
        {loading ? (
          <p style={{ color: "#6b7280" }}>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No requests found.</p>
        ) : (
          <div style={{ marginTop: "10px" }}>
            {requests.map((req) => (
              <div
                key={req.id}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "16px",
                  marginBottom: "12px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                }}
              >
                <p style={{ color: "#1f2937", fontSize: "15px" }}>
                  <strong>Request:</strong> {req.requestText}
                </p>
                <p style={{ marginTop: "4px", color: "#1f2937" }}>
                  <strong>Status:</strong>{" "}
                  <span
                    style={{
                      backgroundColor:
                        req.status === "approved"
                          ? "#D1FAE5"
                          : req.status === "rejected"
                          ? "#FEE2E2"
                          : "#FEF3C7",
                      color: "#111827",
                      padding: "2px 8px",
                      borderRadius: "8px",
                      fontWeight: "600",
                      fontSize: "13px",
                    }}
                  >
                    {req.status}
                  </span>
                </p>

                {req.ebom && (
                  <>
                    <p
                      style={{
                        marginTop: "10px",
                        fontWeight: "600",
                        color: "#111827",
                      }}
                    >
                      eBOM:
                    </p>
                    <pre
                      style={{
                        background: "#f9fafb",
                        padding: "10px",
                        borderRadius: "8px",
                        overflowX: "auto",
                        fontSize: "13px",
                        color: "#1f2937",
                      }}
                    >
                      {JSON.stringify(req.ebom, null, 2)}
                    </pre>
                  </>
                )}

                {req.mbom && (
                  <>
                    <p
                      style={{
                        marginTop: "10px",
                        fontWeight: "600",
                        color: "#111827",
                      }}
                    >
                      mBOM:
                    </p>
                    <pre
                      style={{
                        background: "#f9fafb",
                        padding: "10px",
                        borderRadius: "8px",
                        overflowX: "auto",
                        fontSize: "13px",
                        color: "#1f2937",
                      }}
                    >
                      {JSON.stringify(req.mbom, null, 2)}
                    </pre>
                  </>
                )}

                <small style={{ color: "#6b7280" }}>
                  Created at: {new Date(req.createdAt).toLocaleString()}
                </small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EngineerDashboard;
