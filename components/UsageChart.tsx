"use client"

interface DailyData {
  date: string
  requests: number
  errors: number
  avgResponseTime: number
}

export default function UsageChart({ data, title }: { data: DailyData[]; title: string }) {
  if (!data.length) {
    return (
      <div className="card">
        <h3 className="text-sm font-medium text-gray-400 mb-4">{title}</h3>
        <p className="text-gray-500 text-center py-8">No usage data yet</p>
      </div>
    )
  }

  const maxRequests = Math.max(...data.map((d) => d.requests), 1)

  return (
    <div className="card">
      <h3 className="text-sm font-medium text-gray-400 mb-4">{title}</h3>
      <div className="flex items-end gap-1 h-40">
        {data.map((d) => {
          const height = (d.requests / maxRequests) * 100
          const errorHeight = d.requests > 0 ? (d.errors / d.requests) * height : 0
          return (
            <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
              <div className="absolute bottom-full mb-2 hidden group-hover:block z-10">
                <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs whitespace-nowrap shadow-xl">
                  <p className="text-white font-medium">{d.date}</p>
                  <p className="text-gray-400">{d.requests} requests</p>
                  <p className="text-red-400">{d.errors} errors</p>
                  <p className="text-brand-400">{d.avgResponseTime}ms avg</p>
                </div>
              </div>
              <div className="w-full flex flex-col justify-end" style={{ height: "100%" }}>
                <div
                  className="w-full bg-brand-600 rounded-t-sm transition-all hover:bg-brand-500 relative"
                  style={{ height: `${height}%`, minHeight: d.requests > 0 ? "2px" : "0" }}
                >
                  {errorHeight > 0 && (
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-red-500 rounded-t-sm"
                      style={{ height: `${errorHeight}%` }}
                    />
                  )}
                </div>
              </div>
              <span className="text-[10px] text-gray-600 truncate w-full text-center">
                {d.date.slice(5)}
              </span>
            </div>
          )
        })}
      </div>
      <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-sm bg-brand-600" />
          Requests
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-sm bg-red-500" />
          Errors
        </div>
      </div>
    </div>
  )
}
