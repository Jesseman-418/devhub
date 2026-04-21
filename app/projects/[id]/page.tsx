"use client"

import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState, useCallback } from "react"
import ApiKeyCard from "@/components/ApiKeyCard"
import UsageChart from "@/components/UsageChart"

interface ApiKeyData {
  id: string
  prefix: string
  lastFour: string
  name: string
  rateLimit: number
  isActive: boolean
  lastUsed: string | null
  createdAt: string
}

interface Project {
  id: string
  name: string
  description: string | null
  apiKeys: ApiKeyData[]
  _count: { usageLogs: number }
}

interface UsageStats {
  totalRequests: number
  errorCount: number
  errorRate: string
  avgResponseTime: number
  daily: { date: string; requests: number; errors: number; avgResponseTime: number }[]
  topEndpoints: { endpoint: string; count: number }[]
}

export default function ProjectDetailPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [stats, setStats] = useState<UsageStats | null>(null)
  const [newKeyName, setNewKeyName] = useState("")
  const [newKeyLimit, setNewKeyLimit] = useState(60)
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login")
  }, [status, router])

  const fetchProject = useCallback(async () => {
    const res = await fetch(`/api/projects/${id}`)
    if (!res.ok) { router.push("/projects"); return }
    setProject(await res.json())
    setLoading(false)
  }, [id, router])

  const fetchStats = useCallback(async () => {
    const res = await fetch(`/api/usage?projectId=${id}&days=14`)
    if (res.ok) setStats(await res.json())
  }, [id])

  useEffect(() => {
    if (status !== "authenticated") return
    fetchProject()
    fetchStats()
  }, [status, fetchProject, fetchStats])

  async function createKey(e: React.FormEvent) {
    e.preventDefault()
    if (!newKeyName.trim()) return
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: id, name: newKeyName, rateLimit: newKeyLimit }),
    })
    const data = await res.json()
    setCreatedKey(data.fullKey)
    setNewKeyName("")
    setNewKeyLimit(60)
    fetchProject()
  }

  async function keyAction(keyId: string, action: string) {
    await fetch(`/api/keys/${keyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    })
    fetchProject()
  }

  async function updateRateLimit(keyId: string, limit: number) {
    await fetch(`/api/keys/${keyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rateLimit: limit }),
    })
    fetchProject()
  }

  async function deleteKey(keyId: string) {
    await fetch(`/api/keys/${keyId}`, { method: "DELETE" })
    fetchProject()
  }

  async function deleteProject() {
    await fetch(`/api/projects/${id}`, { method: "DELETE" })
    router.push("/projects")
  }

  if (status === "loading" || loading) {
    return <div className="flex justify-center py-20"><div className="text-gray-500">Loading...</div></div>
  }

  if (!project) return null

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <button onClick={() => router.push("/projects")} className="text-sm text-gray-500 hover:text-gray-300 mb-2 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Projects
          </button>
          <h1 className="text-2xl font-bold text-white">{project.name}</h1>
          {project.description && <p className="text-gray-400 mt-1">{project.description}</p>}
        </div>
        <button onClick={() => setShowDeleteConfirm(true)} className="btn-danger text-sm">Delete Project</button>
      </div>

      {showDeleteConfirm && (
        <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-xl flex items-center justify-between">
          <p className="text-red-400">Delete this project and all its keys/logs?</p>
          <div className="flex gap-2">
            <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={deleteProject} className="btn-danger text-sm">Confirm Delete</button>
          </div>
        </div>
      )}

      {createdKey && (
        <div className="mb-6 p-4 bg-green-900/20 border border-green-800 rounded-xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-green-400 font-medium mb-1">API Key Created</p>
              <p className="text-xs text-gray-400 mb-2">Copy this key now. It will not be shown again.</p>
              <code className="text-sm text-green-300 bg-gray-950 px-3 py-1.5 rounded-lg font-mono block break-all">
                {createdKey}
              </code>
            </div>
            <button onClick={() => setCreatedKey(null)} className="text-gray-500 hover:text-white">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      )}

      {stats && (
        <div className="mb-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Requests", value: stats.totalRequests.toLocaleString() },
              { label: "Error Rate", value: `${stats.errorRate}%` },
              { label: "Avg Response", value: `${stats.avgResponseTime}ms` },
              { label: "API Keys", value: project.apiKeys.length.toString() },
            ].map((s) => (
              <div key={s.label} className="card py-4">
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-xl font-bold text-white mt-1">{s.value}</p>
              </div>
            ))}
          </div>
          <UsageChart data={stats.daily} title="Requests (14 days)" />
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Create API Key</h2>
        <form onSubmit={createKey} className="card flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            placeholder="Key name (e.g., Production)"
            className="input flex-1"
            required
          />
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={newKeyLimit}
              onChange={(e) => setNewKeyLimit(parseInt(e.target.value) || 60)}
              className="input w-24"
              min={1}
              max={10000}
            />
            <span className="text-sm text-gray-500 whitespace-nowrap">req/min</span>
          </div>
          <button type="submit" className="btn-primary whitespace-nowrap">Generate Key</button>
        </form>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-white mb-4">
          API Keys ({project.apiKeys.length})
        </h2>
        {project.apiKeys.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-500">No API keys yet. Create one above.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {project.apiKeys.map((key) => (
              <ApiKeyCard
                key={key.id}
                {...key}
                onRevoke={(id) => keyAction(id, "revoke")}
                onActivate={(id) => keyAction(id, "activate")}
                onRegenerate={(id) => keyAction(id, "regenerate")}
                onDelete={deleteKey}
                onUpdateRateLimit={updateRateLimit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
