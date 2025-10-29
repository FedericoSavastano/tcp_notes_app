'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Workspace } from '@/lib/supabase/utils'
import { WorkspaceMembers } from './WorkspaceMembers'
import { WorkspaceSettings } from './WorkspaceSettings'
import type { NoteWithAuthor } from '@/lib/supabase/utils'

type Tab = 'overview' | 'notes' | 'members' | 'settings'

interface WorkspaceDetailProps {
  workspace: Workspace
  userRole: string
  userId: string
  members: any[]
 notesCount?: number
}

export function WorkspaceDetail({
  workspace,
  userRole,
  userId,
  members,
  notesCount
}: WorkspaceDetailProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<Tab>('overview')

  const tabs = [
    { id: 'overview' as Tab, label: 'Vista General', icon: '📊' },
    { id: 'notes' as Tab, label: 'Notas', icon: '📝' },
    { id: 'members' as Tab, label: 'Miembros', icon: '👥' },
    ...(userRole === 'owner' || userRole === 'admin'
      ? [{ id: 'settings' as Tab, label: 'Configuración', icon: '⚙️' }]
      : []),
  ]

  const handleNotesClick = () => {
    router.push(`/workspaces/${workspace.id}/notes`)
  }

 

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            href="/workspaces"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 mb-2 inline-flex items-center"
          >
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Volver a Workspaces
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {workspace.name}
          </h1>
          {workspace.description && (
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {workspace.description}
            </p>
          )}
        </div>
        <span className="px-3 py-1 text-sm font-medium rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400">
          {userRole === 'owner'
            ? 'Propietario'
            : userRole === 'admin'
            ? 'Administrador'
            : 'Miembro'}
        </span>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'notes') {
                  handleNotesClick()
                } else {
                  setActiveTab(tab.id)
                }
              }}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Miembros
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                      {members.length}
                    </p>
                  </div>
                  <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-full">
                    <svg
                      className="w-8 h-8 text-blue-600 dark:text-blue-400"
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
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Notas
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {notesCount}
                    </p>
                  </div>
                  <div className="bg-green-100 dark:bg-green-900/20 p-3 rounded-full">
                    <svg
                      className="w-8 h-8 text-green-600 dark:text-green-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Tu rol
                    </p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white mt-2">
                      {userRole === 'owner'
                        ? 'Propietario'
                        : userRole === 'admin'
                        ? 'Admin'
                        : 'Miembro'}
                    </p>
                  </div>
                  <div className="bg-purple-100 dark:bg-purple-900/20 p-3 rounded-full">
                    <svg
                      className="w-8 h-8 text-purple-600 dark:text-purple-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Acciones rápidas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={handleNotesClick}
                  className="flex items-center p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
                >
                  <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-lg mr-4">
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
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Ver Notas
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Gestiona las notas de este workspace
                    </p>
                  </div>
                </button>

                {(userRole === 'owner' || userRole === 'admin') && (
                  <button
                    onClick={() => setActiveTab('members')}
                    className="flex items-center p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-green-500 dark:hover:border-green-400 transition-colors"
                  >
                    <div className="bg-green-100 dark:bg-green-900/20 p-3 rounded-lg mr-4">
                      <svg
                        className="w-6 h-6 text-green-600 dark:text-green-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                        />
                      </svg>
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        Invitar Miembro
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Agregar personas al workspace
                      </p>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <WorkspaceMembers
            workspaceId={workspace.id}
            members={members}
            userRole={userRole}
            userId={userId}
          />
        )}

        {activeTab === 'settings' &&
          (userRole === 'owner' || userRole === 'admin') && (
            <WorkspaceSettings workspace={workspace} userRole={userRole} />
          )}
      </div>
    </div>
  )
}

  