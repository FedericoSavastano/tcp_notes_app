import { createClient as createBrowserClient } from './client'
import { createClient as createServerClient } from './server'
import type { Database } from './database.types'

// Type helpers
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Workspace = Database['public']['Tables']['workspaces']['Row']
export type WorkspaceMember = Database['public']['Tables']['workspace_members']['Row']
export type Note = Database['public']['Tables']['notes']['Row']
export type NoteShare = Database['public']['Tables']['note_shares']['Row']

export type WorkspaceWithRole = {
  workspace_id: string
  workspace_name: string
  workspace_description: string | null
  role: Database['public']['Enums']['member_role']
  member_count: number
}

export type NoteWithAuthor = {
  note_id: string
  title: string
  content: string | null
  author_id: string
  author_name: string | null
  author_email: string
  is_own_note: boolean
  can_edit: boolean
  created_at: string
  updated_at: string
}

// Helper to handle Supabase errors
export function handleSupabaseError(error: any) {
  if (error?.code === 'PGRST116') {
    return { error: 'No se encontraron resultados' }
  }
  if (error?.message) {
    return { error: error.message }
  }
  return { error: 'Ocurrió un error desconocido' }
}

// Workspace queries
export async function getUserWorkspaces(userId: string, isServer = false) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .rpc('get_user_workspaces', { user_uuid: userId })

  if (error) return { data: null, error }
  
  // Cast to the correct type
  const workspaces = data as unknown as WorkspaceWithRole[]
  return { data: workspaces, error: null }
}

export async function createWorkspace(
  name: string,
  ownerId: string,
  description?: string,
  isServer = false
) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .from('workspaces')
    .insert({ name, owner_id: ownerId, description })
    .select()
    .single()

  if (error) return { data: null, error }
  return { data, error: null }
}

// Member queries
export async function inviteToWorkspace(
  workspaceId: string,
  inviterId: string,
  inviteeEmail: string,
  isServer = false
) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase.rpc('invite_to_workspace', {
    workspace_uuid: workspaceId,
    inviter_uuid: inviterId,
    invitee_email: inviteeEmail,
  })

  if (error) return { data: null, error }
  return { data, error: null }
}

export async function getWorkspaceMembers(workspaceId: string, isServer = false) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .from('workspace_members')
    .select(`
      id,
      role,
      created_at,
      user:profiles(id, email, full_name, avatar_url)
    `)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true })

  if (error) return { data: null, error }
  return { data, error: null }
}

// Note queries
export async function getAccessibleNotes(
  userId: string,
  workspaceId: string,
  isServer = false
) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .rpc('get_accessible_notes', {
      user_uuid: userId,
      workspace_uuid: workspaceId,
    })

  if (error) return { data: null, error }
  
  // Cast to the correct type
  const notes = data as unknown as NoteWithAuthor[]
  return { data: notes, error: null }
}

export async function createNote(
  workspaceId: string,
  authorId: string,
  title: string,
  content?: string,
  isServer = false
) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .from('notes')
    .insert({
      workspace_id: workspaceId,
      author_id: authorId,
      title,
      content: content || '',
    })
    .select()
    .single()

  if (error) return { data: null, error }
  return { data, error: null }
}

export async function updateNote(
  noteId: string,
  updates: { title?: string; content?: string },
  isServer = false
) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .from('notes')
    .update(updates)
    .eq('id', noteId)
    .select()
    .single()

  if (error) return { data: null, error }
  return { data, error: null }
}

export async function deleteNote(noteId: string, isServer = false) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId)

  if (error) return { error }
  return { error: null }
}

// Note sharing
export async function shareNote(
  noteId: string,
  sharedByUserId: string,
  sharedWithUserId: string,
  canEdit = false,
  isServer = false
) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .from('note_shares')
    .insert({
      note_id: noteId,
      shared_by_user_id: sharedByUserId,
      shared_with_user_id: sharedWithUserId,
      can_edit: canEdit,
    })
    .select()
    .single()

  if (error) return { data: null, error }
  return { data, error: null }
}

export async function getNoteShares(noteId: string, isServer = false) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { data, error } = await supabase
    .from('note_shares')
    .select(`
      id,
      can_edit,
      created_at,
      shared_with:profiles!note_shares_shared_with_user_id_fkey(id, email, full_name)
    `)
    .eq('note_id', noteId)

  if (error) return { data: null, error }
  return { data, error: null }
}

export async function removeNoteShare(shareId: string, isServer = false) {
  const supabase = isServer ? await createServerClient() : createBrowserClient()
  
  const { error } = await supabase
    .from('note_shares')
    .delete()
    .eq('id', shareId)

  if (error) return { error }
  return { error: null }
}