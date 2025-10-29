-- Helper function to check if user is workspace member
CREATE OR REPLACE FUNCTION is_workspace_member(workspace_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = workspace_uuid
    AND user_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get user's workspaces
CREATE OR REPLACE FUNCTION get_user_workspaces(user_uuid UUID)
RETURNS TABLE (
  workspace_id UUID,
  workspace_name TEXT,
  workspace_description TEXT,
  role member_role,
  member_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    w.id,
    w.name,
    w.description,
    wm.role,
    COUNT(wm2.id) as member_count
  FROM workspaces w
  INNER JOIN workspace_members wm ON w.id = wm.workspace_id
  LEFT JOIN workspace_members wm2 ON w.id = wm2.workspace_id
  WHERE wm.user_id = user_uuid
  GROUP BY w.id, w.name, w.description, wm.role
  ORDER BY w.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to invite user to workspace (returns invitation id or error)
CREATE OR REPLACE FUNCTION invite_to_workspace(
  workspace_uuid UUID,
  inviter_uuid UUID,
  invitee_email TEXT
)
RETURNS UUID AS $$
DECLARE
  invitee_id UUID;
  new_member_id UUID;
BEGIN
  -- Check if inviter has permission (owner or admin)
  IF NOT EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = workspace_uuid
    AND user_id = inviter_uuid
    AND role IN ('owner', 'admin')
  ) THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;

  -- Find user by email
  SELECT id INTO invitee_id
  FROM profiles
  WHERE email = invitee_email;

  IF invitee_id IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  -- Check if already a member
  IF EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = workspace_uuid
    AND user_id = invitee_id
  ) THEN
    RAISE EXCEPTION 'User is already a member';
  END IF;

  -- Add member
  INSERT INTO workspace_members (workspace_id, user_id, role)
  VALUES (workspace_uuid, invitee_id, 'member')
  RETURNING id INTO new_member_id;

  RETURN new_member_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get notes accessible to user (own + shared)
CREATE OR REPLACE FUNCTION get_accessible_notes(
  user_uuid UUID,
  workspace_uuid UUID
)
RETURNS TABLE (
  note_id UUID,
  title TEXT,
  content TEXT,
  author_id UUID,
  author_name TEXT,
  is_own_note BOOLEAN,
  can_edit BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    n.id,
    n.title,
    n.content,
    n.author_id,
    p.full_name,
    n.author_id = user_uuid as is_own_note,
    CASE 
      WHEN n.author_id = user_uuid THEN TRUE
      WHEN ns.can_edit THEN TRUE
      ELSE FALSE
    END as can_edit,
    n.created_at,
    n.updated_at
  FROM notes n
  INNER JOIN profiles p ON n.author_id = p.id
  LEFT JOIN note_shares ns ON n.id = ns.note_id AND ns.shared_with_user_id = user_uuid
  WHERE n.workspace_id = workspace_uuid
  AND (
    n.author_id = user_uuid  -- Own notes
    OR ns.shared_with_user_id = user_uuid  -- Shared with user
  )
  AND n.is_archived = FALSE
  ORDER BY n.updated_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;