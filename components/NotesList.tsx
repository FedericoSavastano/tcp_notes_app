'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { NoteWithAuthor } from '@/lib/supabase/utils'
import { NoteEditor } from './NoteEditor'
import { ShareNoteModal } from './ShareNoteModal'

interface NotesListProps {
  notes: NoteWithAuthor[]
  userId: string
  workspaceId: string
}

export function NotesList({ notes, userId, workspaceId }: NotesListProps) {
  const router = useRouter()
  const [editingNote, setEditingNote] = useState<NoteWithAuthor | null>(null)
  const [sharingNote, setSharingNote] = useState<NoteWithAuthor | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (noteId: string, title: string) => {
    if (!confirm(`¿Estás seguro de eliminar "${title}"?`)) {
      return
    }

    setDeletingId(noteId)
    const supabase = createClient()

    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', noteId)
      .eq('author_id', userId) // Extra security check

    if (error) {
      alert(`Error al eliminar: ${error.message}`)
      setDeletingId(null)
      return
    }

    setDeletingId(null)
    router.refresh()
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notes.map((note) => (
          <div
            key={note.note_id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow p-6 flex flex-col"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex-1 line-clamp-2">
                {note.title}
              </h3>
              {note.is_own_note ? (
                <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                  Mía
                </span>
              ) : (
                <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                  Compartida
                </span>
              )}
            </div>

            {note.content && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3 flex-1">
                {note.content}
              </p>
            )}

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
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
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                {note.author_name || note.author_email}
              </div>
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {formatDate(note.updated_at)}
              </div>
            </div>

            <div className="flex space-x-2 mt-4">
              {note.can_edit && (
                <button
                  onClick={() => setEditingNote(note)}
                  className="flex-1 px-3 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Editar
                </button>
              )}

              {note.is_own_note && (
                <>
                  <button
                    onClick={() => setSharingNote(note)}
                    className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                    title="Compartir"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(note.note_id, note.title)}
                    disabled={deletingId === note.note_id}
                    className="px-3 py-2 text-sm border border-red-300 dark:border-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg transition-colors disabled:opacity-50"
                    title="Eliminar"
                  >
                    <svg
                      className="w-4 h-4"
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
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {editingNote && (
        <NoteEditor
          note={editingNote}
          workspaceId={workspaceId}
          userId={userId}
          onClose={() => {
            setEditingNote(null)
            router.refresh()
          }}
        />
      )}

      {sharingNote && (
        <ShareNoteModal
          note={sharingNote}
          workspaceId={workspaceId}
          userId={userId}
          onClose={() => setSharingNote(null)}
        />
      )}
    </>
  )
}