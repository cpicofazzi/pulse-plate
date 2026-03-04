-- Pulse & Plate: Zero-Knowledge RLS Policies
-- Execute this script in your Supabase SQL Editor

-- 1. Enable RLS on all tables
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FoodLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Friendship" ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- USER TABLE POLICIES
-- ==========================================

-- Policy: Users can perfectly read and update their OWN data
CREATE POLICY "Users can read own data" ON "User"
  FOR SELECT USING (auth.uid()::text = id);

CREATE POLICY "Users can update own data" ON "User"
  FOR UPDATE USING (auth.uid()::text = id);

-- Policy: ZERO-KNOWLEDGE FRIEND READ
-- Friends can see each other's basic profiles, but NOT weight or specific diet metrics
-- In Supabase, we handle column-level security either via Views, or by granting SELECT
-- only on specific columns. However, since Prisma is our ORM, the standard way is
-- a permissive row policy, but the Prisma client ensures it only SELECTs Safe Columns
-- on the server side (e.g., `select: { name: true, bufferDays: true }`). 
-- To enforce it strictly at the DB row level:
CREATE POLICY "Users can read friends basic profiles" ON "User"
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM "Friendship"
      WHERE status = 'ACCEPTED' 
      AND (
        (senderId = auth.uid()::text AND receiverId = "User".id) OR
        (receiverId = auth.uid()::text AND senderId = "User".id)
      )
    )
  );

-- ==========================================
-- FOODLOG TABLE POLICIES (STRICTLY PRIVATE)
-- ==========================================

-- Policy: FoodLogs are completely private. NO ONE else can read or write them.
CREATE POLICY "Users can insert own food logs" ON "FoodLog"
  FOR INSERT WITH CHECK (auth.uid()::text = userId);

CREATE POLICY "Users can read own food logs" ON "FoodLog"
  FOR SELECT USING (auth.uid()::text = userId);

CREATE POLICY "Users can update own food logs" ON "FoodLog"
  FOR UPDATE USING (auth.uid()::text = userId);

CREATE POLICY "Users can delete own food logs" ON "FoodLog"
  FOR DELETE USING (auth.uid()::text = userId);

-- ==========================================
-- FRIENDSHIP TABLE POLICIES
-- ==========================================

-- Policy: Users can see Friendships they are a part of
CREATE POLICY "Users can view own friendships" ON "Friendship"
  FOR SELECT USING (
    auth.uid()::text = senderId OR auth.uid()::text = receiverId
  );

-- Policy: Users can send a friend request (INSERT)
CREATE POLICY "Users can insert friendships" ON "Friendship"
  FOR INSERT WITH CHECK (auth.uid()::text = senderId);

-- Policy: Users can accept/block a request they received (UPDATE)
CREATE POLICY "Users can update received friendships" ON "Friendship"
  FOR UPDATE USING (auth.uid()::text = receiverId);

-- Policy: Senders can cancel a request, Receivers can delete/remove a friend (DELETE)
CREATE POLICY "Users can delete friendships" ON "Friendship"
  FOR DELETE USING (
    auth.uid()::text = senderId OR auth.uid()::text = receiverId
  );
