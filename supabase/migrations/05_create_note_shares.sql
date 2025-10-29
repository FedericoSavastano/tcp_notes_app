-- Create note_shares table for sharing notes with specific members
CREATE TABLE note_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  shared_with_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  shared_by_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  can_edit BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(note_id, shared_with_user_id)
);

-- Create indexes
CREATE INDEX note_shares_note_id_idx ON note_shares(note_id);
CREATE INDEX note_shares_shared_with_idx ON note_shares(shared_with_user_id);

-- Enable RLS
ALTER TABLE note_shares ENABLE ROW LEVEL SECURITY;

-- Policies for note_shares
-- Users can view shares for notes they can access
CREATE POLICY "Users can view shares of accessible notes"
  ON note_shares FOR SELECT
  TO authenticated
  USING (
    -- Author of the note can see all shares
    EXISTS (
      SELECT 1 FROM notes
      WHERE notes.id = note_shares.note_id
      AND notes.author_id = auth.uid()
    )
    OR
    -- User the note is shared with can see their share
    note_shares.shared_with_user_id = auth.uid()
  );

-- Only note authors can create shares
CREATE POLICY "Note authors can share their notes"
  ON note_shares FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM notes
      WHERE notes.id = note_shares.note_id
      AND notes.author_id = auth.uid()
    )
    AND auth.uid() = shared_by_user_id
  );

-- Only note authors can update shares
CREATE POLICY "Note authors can update shares"
  ON note_shares FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM notes
      WHERE notes.id = note_shares.note_id
      AND notes.author_id = auth.uid()
    )
  );

-- Note authors can delete shares
CREATE POLICY "Note authors can delete shares"
  ON note_shares FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM notes
      WHERE notes.id = note_shares.note_id
      AND notes.author_id = auth.uid()
    )
  );

-- Create a view for easy querying of shared notes
CREATE OR REPLACE VIEW shared_notes AS
SELECT 
  n.*,
  ns.shared_with_user_id,
  ns.can_edit,
  ns.shared_by_user_id,
  p.full_name as author_name,
  p.email as author_email
FROM notes n
INNER JOIN note_shares ns ON n.id = ns.note_id
INNER JOIN profiles p ON n.author_id = p.id;

-- Grant access to the view
GRANT SELECT ON shared_notes TO authenticated;