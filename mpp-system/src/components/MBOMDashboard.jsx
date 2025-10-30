import React from "react";

export default function MBOMDashboard({ mbomData }) {
  if (!mbomData)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-md text-center">
          <h2 className="text-xl font-semibold text-gray-800">
            No mBOM data generated yet
          </h2>
          <p className="text-gray-500 mt-2">
            Generate an mBOM from the Engineer Dashboard to view details here.
          </p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6 flex justify-center">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-lg p-8">
        {/* Header */}
        <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-3">
          Manufacturing BOM Dashboard
        </h2>

        {/* Station Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mbomData.map((station, index) => (
            <div
              key={station.stationId || index}
              className="bg-gray-50 hover:bg-gray-100 transition-all duration-200 p-6 rounded-xl shadow-sm border border-gray-200"
            >
              <h3 className="font-semibold text-lg text-gray-900 mb-2">
                {station.stationName}
              </h3>
              <div className="mb-2">
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Materials:
                </p>
                <p className="text-sm text-gray-600 bg-white p-2 rounded-md shadow-inner border border-gray-100">
                  {station.materials && station.materials.length > 0
                    ? station.materials.join(", ")
                    : "N/A"}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Operations:
                </p>
                <p className="text-sm text-gray-600 bg-white p-2 rounded-md shadow-inner border border-gray-100">
                  {station.operations && station.operations.length > 0
                    ? station.operations.join(", ")
                    : "N/A"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
