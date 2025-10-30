import React, { useEffect, useState } from "react";
import { GoogleMap, Marker, InfoWindow, useLoadScript } from "@react-google-maps/api";
import stationData from "../data/stationCapabilities.json";
import { useNavigate } from "react-router-dom";

const containerStyle = {
  width: "100%",
  height: "520px",
  borderRadius: "20px",
};

const center = {
  lat: 18.5204,
  lng: 73.8567,
};

export default function OperatorDashboard() {
  const [stations, setStations] = useState([]);
  const [selectedStation, setSelectedStation] = useState(null);
  const navigate = useNavigate();

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: "", // replace with your key
  });

  useEffect(() => {
    setStations(stationData.stations);
  }, []);

  if (loadError) return <p>Error loading map</p>;
  if (!isLoaded) return <p>Loading map...</p>;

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
          <div>
            <h2 style={{ fontWeight: "600", fontSize: "1.5rem", color: "#111827" }}>
              Material Availability Dashboard
            </h2>
            <p style={{ color: "#4B5563", marginTop: "4px" }}>
              View all manufacturing stations and their material availability.
            </p>
          </div>
          <button
            onClick={() => navigate("/engineer")}
            style={{
              backgroundColor: "#3B82F6",
              color: "white",
              border: "none",
              padding: "10px 16px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "500",
              transition: "background 0.3s",
            }}
          >
            Back to Engineer Dashboard
          </button>
        </div>

        {/* Map */}
        <div
          style={{
            borderRadius: "16px",
            overflow: "hidden",
            border: "1px solid #e5e7eb",
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          }}
        >
          <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={13}>
            {stations.map((station) => (
              <Marker
                key={station.id}
                position={{
                  lat: center.lat + (Math.random() - 0.5) * 0.05,
                  lng: center.lng + (Math.random() - 0.5) * 0.05,
                }}
                onClick={() => setSelectedStation(station)}
                icon={{
                  url: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
                  scaledSize: new window.google.maps.Size(36, 36),
                }}
              />
            ))}

            {selectedStation && (
              <InfoWindow
                position={{
                  lat: center.lat + (Math.random() - 0.5) * 0.05,
                  lng: center.lng + (Math.random() - 0.5) * 0.05,
                }}
                onCloseClick={() => setSelectedStation(null)}
              >
                <div
                  style={{
                    backgroundColor: "white",
                    padding: "12px",
                    borderRadius: "12px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    width: "260px",
                    color: "black",
                    border: "1px solid #e5e7eb",
                  }}
                >
                  <h3
                    style={{
                      fontWeight: "600",
                      fontSize: "16px",
                      marginBottom: "4px",
                      color: "#111827",
                    }}
                  >
                    {selectedStation.name}
                  </h3>
                  <p style={{ fontSize: "14px", color: "#111827", marginBottom: "2px" }}>
                    📍 {selectedStation.location}
                  </p>
                  <p style={{ fontSize: "14px", color: "#111827", marginBottom: "6px" }}>
                    👤 {selectedStation.admin.name} (
                    <a
                      href={`mailto:${selectedStation.admin.email}`}
                      style={{ color: "#2563EB", textDecoration: "none" }}
                    >
                      {selectedStation.admin.email}
                    </a>
                    )
                  </p>

                  <hr style={{ margin: "8px 0", borderColor: "#e5e7eb" }} />

                  <p
                    style={{
                      fontWeight: "600",
                      fontSize: "14px",
                      marginBottom: "4px",
                      color: "#111827",
                    }}
                  >
                    Materials:
                  </p>
                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      maxHeight: "100px",
                      overflowY: "auto",
                    }}
                  >
                    {selectedStation.materialsAvailable.map((mat) => (
                      <li
                        key={mat.materialId}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          borderBottom: "1px solid #f3f4f6",
                          paddingBottom: "4px",
                          marginBottom: "4px",
                          fontSize: "13px",
                          color: "#111827",
                        }}
                      >
                        <span>{mat.name}</span>
                        <span style={{ fontWeight: "600" }}>
                          {mat.quantity} {mat.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </div>
      </div>
    </div>
  );
}
