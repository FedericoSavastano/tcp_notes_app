-- Drop ALL existing policies on workspace_members to start fresh
DROP POLICY IF EXISTS "Users can view members of their workspaces" ON workspace_members;
DROP POLICY IF EXISTS "Owners and admins can add members" ON workspace_members;
DROP POLICY IF EXISTS "Owners and admins can update members" ON workspace_members;
DROP POLICY IF EXISTS "Owners and admins can remove members" ON workspace_members;

-- The function user_has_workspace_role is already created in migration 03

-- Simple SELECT policy: you can see members of workspaces you belong to
CREATE POLICY "Users can view members of their workspaces"
  ON workspace_members FOR SELECT
  TO authenticated
  USING (
    user_has_workspace_role(workspace_id, auth.uid(), ARRAY['owner', 'admin', 'member']::member_role[])
  );

-- INSERT policy: owners and admins can add members
CREATE POLICY "Owners and admins can add members"
  ON workspace_members FOR INSERT
  TO authenticated
  WITH CHECK (
    user_has_workspace_role(workspace_id, auth.uid(), ARRAY['owner', 'admin']::member_role[])
  );

-- UPDATE policy: owners and admins can update members
CREATE POLICY "Owners and admins can update members"
  ON workspace_members FOR UPDATE
  TO authenticated
  USING (
    user_has_workspace_role(workspace_id, auth.uid(), ARRAY['owner', 'admin']::member_role[])
  );

-- DELETE policy: owners and admins can remove members
CREATE POLICY "Owners and admins can remove members"
  ON workspace_members FOR DELETE
  TO authenticated
  USING (
    user_has_workspace_role(workspace_id, auth.uid(), ARRAY['owner', 'admin']::member_role[])
  );