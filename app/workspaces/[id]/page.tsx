import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { WorkspaceDetail } from '@/components/WorkspaceDetail'

export default async function WorkspacePage({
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

  // Get workspace details
  const { data: workspace, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !workspace) {
    redirect('/workspaces')
  }

  // Get user's role in this workspace
  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', id)
    .eq('user_id', user.id)
    .single()

  if (!membership) {
    redirect('/workspaces')
  }

  // Get workspace members
  const { data: members } = await supabase
    .from('workspace_members')
    .select(`
      id,
      role,
      created_at,
      user:profiles(id, email, full_name, avatar_url)
    `)
    .eq('workspace_id', id)
    .order('created_at', { ascending: true })

      // Get all notes in this workspace that user can access
  const { data: notes } = await supabase
    .rpc('get_accessible_notes', {
      user_uuid: user.id,
      workspace_uuid: id,
    })

 

  return (
    <WorkspaceDetail
      workspace={workspace}
      userRole={membership.role}
      userId={user.id}
      members={members || []}
      notesCount={notes?.length || 0}
    />
  )
}