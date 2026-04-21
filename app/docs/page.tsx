"use client"

import CodeBlock from "@/components/CodeBlock"

const sections = [
  {
    title: "Authentication",
    content: "All API requests require an API key passed via the `x-api-key` header. Generate keys from the project dashboard.",
    examples: [
      { label: "Header format", code: `x-api-key: dh_your_api_key_here` },
    ],
  },
  {
    title: "Rate Limiting",
    content: "Each API key has a configurable rate limit (default: 60 requests/minute). Rate limit info is returned in response headers.",
    examples: [
      {
        label: "Response headers",
        code: `X-RateLimit-Limit: 60
X-RateLimit-Remaining: 57
X-RateLimit-Reset: 45`,
      },
    ],
  },
  {
    title: "GET /api/v1/data",
    content: "Retrieve sample metric data. Supports pagination via `limit` and `offset` query params.",
    examples: [
      {
        label: "Request",
        code: `curl -H "x-api-key: dh_your_key" \\
  http://localhost:3000/api/v1/data?limit=5&offset=0`,
      },
      {
        label: "Response",
        code: `{
  "data": [
    {
      "id": 1,
      "type": "metric",
      "name": "cpu_usage",
      "value": 72.5,
      "unit": "percent",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": { "total": 5, "limit": 5, "offset": 0 },
  "timestamp": "2024-01-15T12:00:00Z"
}`,
      },
    ],
  },
  {
    title: "POST /api/v1/data",
    content: "Submit new data entries. Request body should be JSON.",
    examples: [
      {
        label: "Request",
        code: `curl -X POST -H "x-api-key: dh_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"temperature","value":23.5}' \\
  http://localhost:3000/api/v1/data`,
      },
      {
        label: "Response (201)",
        code: `{
  "id": 4821,
  "name": "temperature",
  "value": 23.5,
  "createdAt": "2024-01-15T12:00:00Z"
}`,
      },
    ],
  },
  {
    title: "GET /api/v1/users",
    content: "Retrieve sample user data. Filter by `role` (admin, developer, viewer) or `status` (active, inactive).",
    examples: [
      {
        label: "Request",
        code: `curl -H "x-api-key: dh_your_key" \\
  "http://localhost:3000/api/v1/users?role=admin&status=active"`,
      },
      {
        label: "Response",
        code: `{
  "data": [
    {
      "id": 1,
      "name": "Alice Chen",
      "email": "alice@example.com",
      "role": "admin",
      "status": "active"
    }
  ],
  "total": 1
}`,
      },
    ],
  },
  {
    title: "Error Responses",
    content: "The API uses standard HTTP status codes.",
    examples: [
      {
        label: "401 Unauthorized",
        code: `{ "error": "Missing x-api-key header" }
{ "error": "Invalid or revoked API key" }`,
      },
      {
        label: "429 Too Many Requests",
        code: `{
  "error": "Rate limit exceeded",
  "retryAfterMs": 45000
}`,
      },
    ],
  },
]

export default function DocsPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">API Documentation</h1>
        <p className="text-gray-400 mt-2">
          Complete reference for the DevHub API. All endpoints require API key authentication.
        </p>
      </div>

      <div className="mb-8 card">
        <h2 className="text-lg font-semibold text-white mb-3">Base URL</h2>
        <CodeBlock code="http://localhost:3000" />
      </div>

      <div className="space-y-8">
        {sections.map((section) => (
          <div key={section.title} className="card">
            <h2 className="text-lg font-semibold text-white mb-2">
              {section.title.startsWith("GET") || section.title.startsWith("POST") ? (
                <>
                  <span className={`text-sm font-mono mr-2 px-2 py-0.5 rounded ${
                    section.title.startsWith("GET") ? "bg-green-900/50 text-green-400" : "bg-blue-900/50 text-blue-400"
                  }`}>
                    {section.title.split(" ")[0]}
                  </span>
                  <span className="font-mono text-gray-300">{section.title.split(" ").slice(1).join(" ")}</span>
                </>
              ) : (
                section.title
              )}
            </h2>
            <p className="text-gray-400 text-sm mb-4">{section.content}</p>
            <div className="space-y-4">
              {section.examples.map((ex) => (
                <div key={ex.label}>
                  <p className="text-xs text-gray-500 mb-1">{ex.label}</p>
                  <CodeBlock code={ex.code} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
