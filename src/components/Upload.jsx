import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import { useResetNotifier } from "./useResetNotifier";
import Notification from "./Notification";
import sets from "./data.js";
import { useGlobalContext } from "./context/CoordsContext.jsx";

const Upload = () => {
  const [csvData, setCsvData] = useState([]);
  const sendNotification = useResetNotifier();
  const [success, setSuccess] = useState(false);
  const [name, setName] = useState("");
  const [products, setProducts] = useState([]);
  const { coordsData, loading } = useGlobalContext();

  const API_URI = "https://inventorybackend-m1z8.onrender.com/api/product";

  const fetchProducts = async () => {
    try {
      const res = await fetch(API_URI);
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.log("Failed to fetch orders", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const allRows = results.data;

        const matchedFields = allRows
          .filter((p) => p["Product Sku Code"] !== "unmapped")
          .map((row) => ({
            sku: row["Product Sku Code"],
          }));

        setCsvData(matchedFields);
      },
    });
  };

  const handleDownload = (inventoryAction) => {
    if (!csvData.length) return;

    const rowsToExport = [];

    csvData.forEach((row) => {
      const [style, ...rest] = row?.sku.split("-");
      const suffix = rest.join("-");

      const matchSet = coordsData[style];

      if (matchSet) {
        [matchSet.style1, matchSet.style2].forEach((newStyle) => {
          const fullSku = `${newStyle}-${suffix}`;
          const matchedProduct = products.find((p) => p.style_code == newStyle);
          rowsToExport.push({
            DropshipWarehouseId: "22784",
            "Item SkuCode": fullSku,
            InventoryAction: inventoryAction,
            QtyIncludesBlocked: "",
            Qty: inventoryAction === "ADD" ? "2" : "0",
            RackSpace: "Virtual",
            "Last Purchase Price": "",
            Notes: "",
          });
        });
      } else {
        const matched = products.find((p) => p.style_code == style);
        rowsToExport.push({
          DropshipWarehouseId: "22784",
          "Item SkuCode": row.sku,
          InventoryAction: inventoryAction,
          QtyIncludesBlocked: "",
          Qty: inventoryAction === "ADD" ? "2" : "0",
          RackSpace: "Virtual",
          "Last Purchase Price": "",
          Notes: "",
        });
      }
    });

    const csv = Papa.unparse(rowsToExport);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "UpdateInStockQtyAnd_orLastPurchasePrice.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (inventoryAction === "RESET") {
      sendNotification(name);
      setSuccess(true);
    }
  };

  const names = ["Tanishq", "Kajal2", "Alok", "Tushar", "Ganesh"];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading inventory data...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Notification state={success} />

      {/* Header Section */}
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Upload Card */}
          <div className="bg-white rounded-2xl  p-6 mb-8 border border-gray-200">
            <div className="text-center mb-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Inventory Management System
              </h1>
              <p className="text-gray-600">
                Upload your order information sheet to process inventory updates
              </p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center justify-center p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex-1 max-w-md">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload CSV File
                </label>
                <input
                  type="file"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  accept=".csv"
                  onChange={handleFileChange}
                />
              </div>

              <div className="w-full md:w-55">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Operator
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 bg-yellow-50 font-medium text-gray-800"
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                >
                  <option value="">Choose your name</option>
                  {names.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {csvData.length > 0 && (
            <div className="bg-white rounded-2xl  p-6 mb-8 border border-gray-200">
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button
                  onClick={() => handleDownload("RESET")}
                  disabled={csvData.length <= 0 || name === ""}
                  className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2
                    ${csvData.length <= 0 || name === ""
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Download Reset Stock
                </button>

                <button
                  onClick={() => handleDownload("ADD")}
                  disabled={csvData.length <= 0 || name === ""}
                  className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2
                    ${csvData.length <= 0 || name === ""
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Stock
                </button>
              </div>
            </div>
          )}



          {/* Data Table */}
          {csvData.length > 0 && (
            <div className="bg-white rounded-2xl  p-6 border border-gray-200 overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Processed Inventory Data
                </h2>
                <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                  {csvData.length} items
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {["DropshipWarehouseId", "Item SkuCode", "InventoryAction", "QtyIncludesBlocked", "Qty", "RackSpace", "Last Purchase Price", "Notes"].map((header) => (
                        <th
                          key={header}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {csvData.map((row, index) => {
                      const styleNumber = row?.sku?.split("-")[0];
                      const match = products.find((p) => p.style_code == styleNumber);
                      const isCoordSet = coordsData[styleNumber];

                      return (
                        <tr
                          key={index}
                          className={`hover:bg-gray-50 transition-colors ${isCoordSet ? 'bg-purple-50 hover:bg-purple-100' : ''
                            }`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">22784</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            <div className="flex items-center gap-2">
                              {row.sku}
                              {isCoordSet && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                  Set
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">ADD</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"></td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">2</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Virtual</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"></td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Upload;