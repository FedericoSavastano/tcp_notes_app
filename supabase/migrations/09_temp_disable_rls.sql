-- Temporally disable RLS on workspaces to debug
ALTER TABLE workspaces DISABLE ROW LEVEL SECURITY;

-- Also make sure workspace_members policies are simple
DROP POLICY IF EXISTS "Users can view members of their workspaces" ON workspace_members;
DROP POLICY IF EXISTS "Owners and admins can add members" ON workspace_members;
DROP POLICY IF EXISTS "Owners and admins can update members" ON workspace_members;
DROP POLICY IF EXISTS "Owners and admins can remove members" ON workspace_members;

-- Very permissive policies for workspace_members (just to test)
CREATE POLICY "Allow all select on workspace_members"
  ON workspace_members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow all insert on workspace_members"
  ON workspace_members FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all update on workspace_members"
  ON workspace_members FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow all delete on workspace_members"
  ON workspace_members FOR DELETE
  TO authenticated
  USING (true);