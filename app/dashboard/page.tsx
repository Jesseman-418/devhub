"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import UsageChart from "@/components/UsageChart"
import Link from "next/link"

interface Project {
  id: string
  name: string
  _count: { apiKeys: number; usageLogs: number }
}

interface UsageStats {
  totalRequests: number
  errorCount: number
  errorRate: string
  avgResponseTime: number
  daily: { date: string; requests: number; errors: number; avgResponseTime: number }[]
  topEndpoints: { endpoint: string; count: number }[]
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>("")
  const [stats, setStats] = useState<UsageStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login")
  }, [status, router])

  useEffect(() => {
    if (status !== "authenticated") return
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => {
        setProjects(data)
        if (data.length > 0) setSelectedProject(data[0].id)
        setLoading(false)
      })
  }, [status])

  useEffect(() => {
    if (!selectedProject) return
    fetch(`/api/usage?projectId=${selectedProject}&days=14`)
      .then((r) => r.json())
      .then(setStats)
  }, [selectedProject])

  if (status === "loading" || loading) {
    return <div className="flex justify-center py-20"><div className="text-gray-500">Loading...</div></div>
  }

  if (!session) return null

  if (projects.length === 0) {
    return (
      <div className="text-center py-20">
        <svg className="w-16 h-16 text-gray-700 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        <h2 className="text-xl font-semibold text-white mb-2">No projects yet</h2>
        <p className="text-gray-400 mb-6">Create your first project to start managing API keys</p>
        <Link href="/projects" className="btn-primary">Create Project</Link>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">API usage overview</p>
        </div>
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          className="input w-auto"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {stats && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Requests", value: stats.totalRequests.toLocaleString(), color: "text-white" },
              { label: "Error Rate", value: `${stats.errorRate}%`, color: parseFloat(stats.errorRate) > 5 ? "text-red-400" : "text-green-400" },
              { label: "Avg Response", value: `${stats.avgResponseTime}ms`, color: stats.avgResponseTime > 500 ? "text-yellow-400" : "text-green-400" },
              { label: "Errors", value: stats.errorCount.toLocaleString(), color: stats.errorCount > 0 ? "text-red-400" : "text-green-400" },
            ].map((stat) => (
              <div key={stat.label} className="card">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <UsageChart data={stats.daily} title="Requests (14 days)" />
            </div>
            <div className="card">
              <h3 className="text-sm font-medium text-gray-400 mb-4">Top Endpoints</h3>
              {stats.topEndpoints.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No data</p>
              ) : (
                <div className="space-y-3">
                  {stats.topEndpoints.map((ep) => (
                    <div key={ep.endpoint} className="flex items-center justify-between">
                      <span className="text-sm text-gray-300 font-mono truncate mr-2">{ep.endpoint}</span>
                      <span className="text-sm text-gray-500 shrink-0">{ep.count.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
