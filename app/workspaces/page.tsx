import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { WorkspacesList } from '@/components/WorkspacesList'
import { CreateWorkspaceButton } from '@/components/CreateWorkspaceButton'

export default async function WorkspacesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user's workspaces using the RPC function
  const { data: workspaces, error } = await supabase
    .rpc('get_user_workspaces', { user_uuid: user.id })

  if (error) {
    console.error('Error fetching workspaces:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Mis Workspaces
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Gestiona tus espacios de trabajo y colabora con tu equipo
          </p>
        </div>
        <CreateWorkspaceButton userId={user.id} />
      </div>

      {workspaces && workspaces.length > 0 ? (
        <WorkspacesList workspaces={workspaces} userId={user.id} />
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
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No tienes workspaces aún
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Crea tu primer workspace para empezar a organizar tus notas y colaborar con tu equipo
            </p>
            <CreateWorkspaceButton userId={user.id} />
          </div>
        </div>
      )}
    </div>
  )
}