-- Disable RLS on notes and note_shares to avoid recursion issues
-- Security will be handled at application level

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view notes in their workspaces" ON notes;
DROP POLICY IF EXISTS "Users can create notes in their workspaces" ON notes;
DROP POLICY IF EXISTS "Users can update their own notes" ON notes;
DROP POLICY IF EXISTS "Users can delete their own notes" ON notes;

DROP POLICY IF EXISTS "Users can view shares of accessible notes" ON note_shares;
DROP POLICY IF EXISTS "Note authors can share their notes" ON note_shares;
DROP POLICY IF EXISTS "Note authors can update shares" ON note_shares;
DROP POLICY IF EXISTS "Note authors can delete shares" ON note_shares;

-- Disable RLS
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces DISABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE notes DISABLE ROW LEVEL SECURITY;
ALTER TABLE note_shares DISABLE ROW LEVEL SECURITY;