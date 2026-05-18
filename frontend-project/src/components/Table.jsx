import React from 'react';

export default function Table({ columns, rows, actions }) {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-panel shadow-xl shadow-purple-900/10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line text-center text-sm font-bold text-ink">
          <thead className="bg-brand text-xs font-black uppercase text-white">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3">
                  {column.label}
                </th>
              ))}
              {actions ? <th className="px-4 py-3">Actions</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr className="hover:bg-panelSoft" key={row._id || row.recordNumber || row.paymentNumber || row.serviceCode || row.plateNumber}>
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
                {actions ? <td className="px-4 py-3">{actions(row)}</td> : null}
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-8 text-center font-bold text-ink">
                  No records yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
