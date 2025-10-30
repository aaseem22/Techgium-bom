// src/components/BOMTreeView.jsx
import React, { useRef, useEffect, useState } from "react";
import Tree from "react-d3-tree";

const containerStyles = {
  width: "100%",
  height: "500px",
  background: "#f9fafb",
  borderRadius: "12px",
  padding: "10px",
  marginTop: "1rem",
};

export default function BOMTreeView({ data, title }) {
  const treeContainer = useRef(null);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });

  // Automatically center tree
  useEffect(() => {
    if (treeContainer.current) {
      const dimensions = treeContainer.current.getBoundingClientRect();
      setTranslate({
        x: dimensions.width / 2,
        y: 60,
      });
    }
  }, []);

  if (!data || data.length === 0)
    return <p style={{ color: "#6b7280" }}>No {title} data available.</p>;

  // Convert flat list to hierarchical structure
  const rootNode = {
    name: title,
    children: data.map((item, index) => ({
      name: item.item || item.component || `Part ${index + 1}`,
      attributes: {
        Qty: item.qty || "-",
        Spec: item.spec || "-",
        Process: item.process || "-",
      },
    })),
  };

  return (
    <div ref={treeContainer} style={containerStyles}>
      <h3 style={{ marginBottom: "10px", fontWeight: 600, color: "#111827" }}>
        {title} Tree View
      </h3>
      <Tree
        data={rootNode}
        translate={translate}
        orientation="vertical"
        nodeSize={{ x: 250, y: 100 }}
        styles={{
          links: {
            stroke: "#9ca3af",
            strokeWidth: 1.5,
          },
          nodes: {
            node: {
              circle: { fill: "#3B82F6", r: 10 },
              name: { fill: "#111827", fontSize: "14px", fontWeight: 600 },
              attributes: { fill: "#374151", fontSize: "12px" },
            },
            leafNode: {
              circle: { fill: "#10B981", r: 10 },
              name: { fill: "#111827", fontSize: "14px" },
              attributes: { fill: "#374151", fontSize: "12px" },
            },
          },
        }}
      />
    </div>
  );
}
