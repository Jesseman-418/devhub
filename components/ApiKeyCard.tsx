"use client"

import { useState } from "react"

interface ApiKeyProps {
  id: string
  prefix: string
  lastFour: string
  name: string
  rateLimit: number
  isActive: boolean
  lastUsed: string | null
  createdAt: string
  onRevoke: (id: string) => void
  onActivate: (id: string) => void
  onRegenerate: (id: string) => void
  onDelete: (id: string) => void
  onUpdateRateLimit: (id: string, limit: number) => void
}

export default function ApiKeyCard({
  id, prefix, lastFour, name, rateLimit, isActive, lastUsed, createdAt,
  onRevoke, onActivate, onRegenerate, onDelete, onUpdateRateLimit,
}: ApiKeyProps) {
  const [editingLimit, setEditingLimit] = useState(false)
  const [newLimit, setNewLimit] = useState(rateLimit)
  const [showActions, setShowActions] = useState(false)

  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-white">{name}</h3>
          <p className="text-sm text-gray-400 font-mono mt-1">
            {prefix}...{lastFour}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={isActive ? "badge-active" : "badge-inactive"}>
            {isActive ? "Active" : "Revoked"}
          </span>
          <button
            onClick={() => setShowActions(!showActions)}
            className="text-gray-400 hover:text-white p-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01" />
            </svg>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
        <div>
          <span className="text-gray-500">Rate Limit</span>
          {editingLimit ? (
            <div className="flex items-center gap-1 mt-1">
              <input
                type="number"
                value={newLimit}
                onChange={(e) => setNewLimit(parseInt(e.target.value) || 0)}
                className="input w-20 text-sm py-1 px-2"
                min={1}
                max={10000}
              />
              <button
                onClick={() => { onUpdateRateLimit(id, newLimit); setEditingLimit(false) }}
                className="text-brand-400 hover:text-brand-300 text-xs"
              >
                Save
              </button>
            </div>
          ) : (
            <p
              className="text-white cursor-pointer hover:text-brand-400 mt-1"
              onClick={() => setEditingLimit(true)}
            >
              {rateLimit} req/min
            </p>
          )}
        </div>
        <div>
          <span className="text-gray-500">Last Used</span>
          <p className="text-white mt-1">
            {lastUsed ? new Date(lastUsed).toLocaleDateString() : "Never"}
          </p>
        </div>
        <div>
          <span className="text-gray-500">Created</span>
          <p className="text-white mt-1">{new Date(createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      {showActions && (
        <div className="mt-4 flex flex-wrap gap-2 pt-4 border-t border-gray-800">
          {isActive ? (
            <button onClick={() => onRevoke(id)} className="btn-secondary text-sm py-1">
              Revoke
            </button>
          ) : (
            <button onClick={() => onActivate(id)} className="btn-secondary text-sm py-1">
              Activate
            </button>
          )}
          <button onClick={() => onRegenerate(id)} className="btn-secondary text-sm py-1">
            Regenerate
          </button>
          <button onClick={() => onDelete(id)} className="btn-danger text-sm py-1">
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
