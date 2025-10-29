'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Workspace } from '@/lib/supabase/utils'

interface WorkspaceSettingsProps {
  workspace: Workspace
  userRole: string
}

export function WorkspaceSettings({
  workspace,
  userRole,
}: WorkspaceSettingsProps) {
  const router = useRouter()
  const [name, setName] = useState(workspace.name)
  const [description, setDescription] = useState(workspace.description || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    const supabase = createClient()

    const { error: updateError } = await supabase
      .from('workspaces')
      .update({
        name,
        description: description || null,
      })
      .eq('id', workspace.id)

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    setSuccess('Workspace actualizado correctamente')
    setLoading(false)
    router.refresh()
  }

  const handleDelete = async () => {
    if (
      !confirm(
        `¿Estás seguro de eliminar el workspace "${workspace.name}"? Esta acción no se puede deshacer.`
      )
    ) {
      return
    }

    const confirmText = prompt(
      'Escribe "ELIMINAR" para confirmar la eliminación:'
    )

    if (confirmText !== 'ELIMINAR') {
      alert('Confirmación incorrecta. No se eliminó el workspace.')
      return
    }

    const supabase = createClient()
    const { error } = await supabase
      .from('workspaces')
      .delete()
      .eq('id', workspace.id)

    if (error) {
      alert(`Error al eliminar workspace: ${error.message}`)
      return
    }

    router.push('/workspaces')
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Configuración del Workspace
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Administra la información y configuración del workspace
        </p>
      </div>

      {/* Update Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Información General
        </h3>

        <form onSubmit={handleUpdate} className="space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Nombre del Workspace
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Descripción
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Describe el propósito de este workspace..."
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors"
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>

      {/* Danger Zone - Only for owners */}
      {userRole === 'owner' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border-2 border-red-200 dark:border-red-900">
          <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">
            Zona de Peligro
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Estas acciones son irreversibles. Por favor, procede con cuidado.
          </p>

          <button
            onClick={handleDelete}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            <span>Eliminar Workspace</span>
          </button>
        </div>
      )}
    </div>
  )
}