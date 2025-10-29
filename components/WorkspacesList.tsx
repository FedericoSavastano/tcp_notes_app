'use client'

import Link from 'next/link'
import type { WorkspaceWithRole } from '@/lib/supabase/utils'

interface WorkspacesListProps {
  workspaces: WorkspaceWithRole[]
  userId: string
}

export function WorkspacesList({ workspaces }: WorkspacesListProps) {
  const getRoleBadge = (role: string) => {
    const badges = {
      owner: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
      admin: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
      member: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    }
    return badges[role as keyof typeof badges] || badges.member
  }

  const getRoleLabel = (role: string) => {
    const labels = {
      owner: 'Propietario',
      admin: 'Administrador',
      member: 'Miembro',
    }
    return labels[role as keyof typeof labels] || role
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {workspaces.map((workspace) => (
        <Link
          key={workspace.workspace_id}
          href={`/workspaces/${workspace.workspace_id}`}
          className="group"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow p-6 h-full border-2 border-transparent group-hover:border-blue-500 dark:group-hover:border-blue-400">
            <div className="flex items-start justify-between mb-3">
              <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-lg">
                <svg
                  className="w-6 h-6 text-blue-600 dark:text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <span
                className={`px-2.5 py-1 text-xs font-medium rounded-full ${getRoleBadge(
                  workspace.role
                )}`}
              >
                {getRoleLabel(workspace.role)}
              </span>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {workspace.workspace_name}
            </h3>

            {workspace.workspace_description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {workspace.workspace_description}
              </p>
            )}

            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
              <svg
                className="w-4 h-4 mr-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              {workspace.member_count}{' '}
              {workspace.member_count === 1 ? 'miembro' : 'miembros'}
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}