import React, { useState } from "react";
import { generateBOM } from "../api/geminiClient";

export default function EBOMGenerator() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim()) return alert("Please describe your assembly first.");
    setLoading(true);
    try {
      const data = await generateBOM(input);
      setResult(data);
    } catch (err) {
      console.error("Error generating BOM:", err);
      alert("Failed to generate BOM. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 flex justify-center items-start py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg p-8 transition-all duration-300 hover:shadow-xl">
        <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 text-center mb-6">
          eBOM → mBOM Generator
        </h2>

        {/* Input Section */}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your product or assembly (e.g., 'Control panel for PNL-450 with sensors and wiring harness')..."
          className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-800 placeholder-gray-400 resize-none mb-4"
          rows={5}
        />

        <div className="flex justify-center">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className={`px-6 py-2.5 rounded-xl text-white font-medium transition-all duration-200 ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
            }`}
          >
            {loading ? "Generating..." : "Generate eBOM → mBOM"}
          </button>
        </div>

        {/* Output Section */}
        {result && (
          <div className="mt-8 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-1">
                Engineering BOM (eBOM)
              </h3>
              <pre className="bg-gray-100 p-4 rounded-xl text-sm overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(result.eBOM, null, 2)}
              </pre>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-1">
                Manufacturing BOM (mBOM)
              </h3>
              <pre className="bg-gray-100 p-4 rounded-xl text-sm overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(result.mBOM, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
