import React from "react";

export default function MaterialTable({ columns, data }) {
  return (
    <table className="min-w-full bg-white border">
      <thead>
        <tr className="bg-gray-200">
          {columns.map((col) => (
            <th key={col} className="py-2 px-4 border">
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => (
          <tr key={index} className="border-b hover:bg-gray-100">
            {columns.map((col) => (
              <td key={col} className="py-2 px-4">
                {row[col]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
