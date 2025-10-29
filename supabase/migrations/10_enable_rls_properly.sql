-- Re-enable RLS on workspaces
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- Drop the temporary permissive policies
DROP POLICY IF EXISTS "Allow all select on workspace_members" ON workspace_members;
DROP POLICY IF EXISTS "Allow all insert on workspace_members" ON workspace_members;
DROP POLICY IF EXISTS "Allow all update on workspace_members" ON workspace_members;
DROP POLICY IF EXISTS "Allow all delete on workspace_members" ON workspace_members;

-- WORKSPACES POLICIES
-- SELECT: Can only see workspaces where you're a member
CREATE POLICY "workspace_select_policy"
  ON workspaces FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT workspace_id 
      FROM workspace_members 
      WHERE user_id = auth.uid()
    )
  );

-- INSERT: Anyone can create, we validate owner_id on client side
CREATE POLICY "workspace_insert_policy"
  ON workspaces FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- UPDATE: Only owner can update
CREATE POLICY "workspace_update_policy"
  ON workspaces FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid());

-- DELETE: Only owner can delete
CREATE POLICY "workspace_delete_policy"
  ON workspaces FOR DELETE
  TO authenticated
  USING (owner_id = auth.uid());

-- WORKSPACE_MEMBERS POLICIES
-- SELECT: Can see members if you're a member of that workspace
CREATE POLICY "members_select_policy"
  ON workspace_members FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id 
      FROM workspace_members 
      WHERE user_id = auth.uid()
    )
  );

-- INSERT: Can add members if you're owner/admin OR if it's the initial owner creation
CREATE POLICY "members_insert_policy"
  ON workspace_members FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Allow if you're owner/admin of this workspace
    workspace_id IN (
      SELECT workspace_id 
      FROM workspace_members 
      WHERE user_id = auth.uid() 
      AND role IN ('owner', 'admin')
    )
    OR
    -- OR if this is the first member (owner) being added via trigger
    NOT EXISTS (
      SELECT 1 
      FROM workspace_members 
      WHERE workspace_id = workspace_members.workspace_id
    )
  );

-- UPDATE: Only owner/admin can update members
CREATE POLICY "members_update_policy"
  ON workspace_members FOR UPDATE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id 
      FROM workspace_members 
      WHERE user_id = auth.uid() 
      AND role IN ('owner', 'admin')
    )
  );

-- DELETE: Only owner/admin can delete members
CREATE POLICY "members_delete_policy"
  ON workspace_members FOR DELETE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id 
      FROM workspace_members 
      WHERE user_id = auth.uid() 
      AND role IN ('owner', 'admin')
    )
  );