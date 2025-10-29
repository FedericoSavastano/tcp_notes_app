'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { NoteWithAuthor } from '@/lib/supabase/utils'

interface ShareNoteModalProps {
  note: NoteWithAuthor
  workspaceId: string
  userId: string
  onClose: () => void
}

export function ShareNoteModal({ note, workspaceId, userId, onClose }: ShareNoteModalProps) {
  const router = useRouter()
  const [members, setMembers] = useState<any[]>([])
  const [shares, setShares] = useState<any[]>([])
  const [selectedMember, setSelectedMember] = useState('')
  const [canEdit, setCanEdit] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const supabase = createClient()

    // Get workspace members (excluding self)
    const { data: membersData } = await supabase
      .from('workspace_members')
      .select('user_id, user:profiles(id, email, full_name)')
      .eq('workspace_id', workspaceId)
      .neq('user_id', userId)

    if (membersData) {
      setMembers(membersData)
    }

    // Get existing shares
    const { data: sharesData } = await supabase
      .from('note_shares')
      .select(`
        id,
        can_edit,
        shared_with_user_id,
        shared_with:profiles!note_shares_shared_with_user_id_fkey(id, email, full_name)
      `)
      .eq('note_id', note.note_id)

    if (sharesData) {
      setShares(sharesData)
    }
  }

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMember) return

    setError('')
    setLoading(true)

    const supabase = createClient()

    const { error: shareError } = await supabase
      .from('note_shares')
      .insert({
        note_id: note.note_id,
        shared_with_user_id: selectedMember,
        shared_by_user_id: userId,
        can_edit: canEdit,
      })

    if (shareError) {
      setError(shareError.message)
      setLoading(false)
      return
    }

    setSelectedMember('')
    setCanEdit(false)
    setLoading(false)
    loadData()
    router.refresh()
  }

  const handleRemoveShare = async (shareId: string) => {
    const supabase = createClient()

    const { error } = await supabase
      .from('note_shares')
      .delete()
      .eq('id', shareId)

    if (error) {
      alert(`Error: ${error.message}`)
      return
    }

    loadData()
    router.refresh()
  }

  const availableMembers = members.filter(
    (member) => !shares.some((share) => share.shared_with_user_id === member.user_id)
  )

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Compartir "{note.title}"
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Share Form */}
        {availableMembers.length > 0 && (
          <form onSubmit={handleShare} className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
              Compartir con un miembro
            </h3>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm mb-3">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">Selecciona un miembro...</option>
                {availableMembers.map((member) => (
                  <option key={member.user_id} value={member.user_id}>
                    {member.user.full_name || member.user.email}
                  </option>
                ))}
              </select>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canEdit}
                  onChange={(e) => setCanEdit(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Permitir editar esta nota
                </span>
              </label>

              <button
                type="submit"
                disabled={loading || !selectedMember}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors"
              >
                {loading ? 'Compartiendo...' : 'Compartir'}
              </button>
            </div>
          </form>
        )}

        {/* Current Shares */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Compartida con ({shares.length})
          </h3>

          {shares.length > 0 ? (
            <div className="space-y-2">
              {shares.map((share) => (
                <div
                  key={share.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                      {share.shared_with.full_name?.[0]?.toUpperCase() ||
                        share.shared_with.email[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {share.shared_with.full_name || share.shared_with.email}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {share.can_edit ? 'Puede editar' : 'Solo lectura'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveShare(share.id)}
                    className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-2"
                    title="Dejar de compartir"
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
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              Esta nota no está compartida con nadie
            </p>
          )}
        </div>

        <div className="mt-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}