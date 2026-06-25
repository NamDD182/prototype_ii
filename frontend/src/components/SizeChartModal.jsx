export default function SizeChartModal({ chart, onClose }) {
  if (!chart) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex animate-pii-fade items-center justify-center bg-[rgba(20,18,14,.5)] p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[560px] animate-pii-rise rounded-[18px] bg-sand px-5 pb-8 pt-8 text-paper sm:px-[38px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-[22px] leading-none text-[#9b958a]"
        >
          ×
        </button>
        <div className="mb-6 text-[11px] tracking-[.24em] text-[#9b958a]">SIZE CHART — CM</div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {chart.cols.map((col) => (
                  <th
                    key={col}
                    className="rounded-sm bg-sand-2 px-2 py-[9px] text-center text-[10px] tracking-[.1em] uppercase font-normal"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.rows.map((row, i) => (
                <tr key={i} className="border-b border-[rgba(244,241,234,.16)]">
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className="py-[14px] px-2 text-center align-middle text-[13px] uppercase tracking-[.04em]"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 text-[10px] leading-relaxed tracking-[.08em] text-[#7d776d]">
          Measurements are taken flat. Allow 1–2 cm tolerance for vintage and garment-dyed pieces.
        </div>
      </div>
    </div>
  );
}
