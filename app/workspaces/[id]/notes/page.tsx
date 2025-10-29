import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NotesList } from '@/components/NotesList'
import { CreateNoteButton } from '@/components/CreateNoteButton'
import Link from 'next/link'

export default async function NotesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Verify user is member of workspace
  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', id)
    .eq('user_id', user.id)
    .single()

  if (!membership) {
    redirect('/workspaces')
  }

  // Get workspace info
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('name')
    .eq('id', id)
    .single()

  // Get all notes in this workspace that user can access
  const { data: notes } = await supabase
    .rpc('get_accessible_notes', {
      user_uuid: user.id,
      workspace_uuid: id,
    })

  return (
    <div className="space-y-6">
      {/* Breadcrumb / Back button */}
      <div>
        <Link
          href={`/workspaces/${id}`}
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
          Volver al Workspace
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Notas - {workspace?.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {notes?.length || 0} {notes?.length === 1 ? 'nota' : 'notas'}
          </p>
        </div>
        <CreateNoteButton workspaceId={id} userId={user.id} />
      </div>

      {notes && notes.length > 0 ? (
        <NotesList notes={notes as any[]} userId={user.id} workspaceId={id} />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="bg-gray-100 dark:bg-gray-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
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
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No hay notas aún
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Crea tu primera nota para empezar a organizar tus ideas
            </p>
            <CreateNoteButton workspaceId={id} userId={user.id} />
          </div>
        </div>
      )}
    </div>
  )
}