"use client"

import Link from "next/link"

interface ProjectCardProps {
  id: string
  name: string
  description: string | null
  keyCount: number
  logCount: number
  createdAt: string
}

export default function ProjectCard({ id, name, description, keyCount, logCount, createdAt }: ProjectCardProps) {
  return (
    <Link href={`/projects/${id}`} className="card block hover:border-gray-700 transition-colors group">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-white group-hover:text-brand-400 transition-colors">
            {name}
          </h3>
          {description && (
            <p className="text-sm text-gray-400 mt-1 line-clamp-2">{description}</p>
          )}
        </div>
        <svg className="w-5 h-5 text-gray-600 group-hover:text-gray-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
      <div className="mt-4 flex gap-4 text-sm text-gray-500">
        <span>{keyCount} API key{keyCount !== 1 ? "s" : ""}</span>
        <span>{logCount.toLocaleString()} request{logCount !== 1 ? "s" : ""}</span>
        <span>Created {new Date(createdAt).toLocaleDateString()}</span>
      </div>
    </Link>
  )
}
