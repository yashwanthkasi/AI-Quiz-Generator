/*
  # Create quiz_attempts table

  1. New Tables
    - `quiz_attempts`
      - `id` (uuid, primary key) - Unique identifier for each quiz attempt
      - `quiz_title` (text) - Title of the quiz
      - `topic` (text) - Quiz topic/subject
      - `score` (integer) - Percentage score (0-100)
      - `total_questions` (integer) - Total number of questions
      - `correct_answers` (integer) - Number of correct answers
      - `incorrect_answers` (integer) - Number of incorrect answers
      - `skipped_answers` (integer) - Number of skipped questions
      - `answers` (jsonb) - User's answers in JSON format
      - `completed_at` (timestamptz) - Timestamp when quiz was completed
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on `quiz_attempts` table
    - Add policy for public read access (no authentication required for this demo)
    - Add policy for public insert access

  3. Indexes
    - Add index on completed_at for efficient date-based queries
    - Add index on topic for filtering by subject
*/

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_title text NOT NULL,
  topic text NOT NULL,
  score integer NOT NULL CHECK (score >= 0 AND score <= 100),
  total_questions integer NOT NULL CHECK (total_questions > 0),
  correct_answers integer NOT NULL DEFAULT 0,
  incorrect_answers integer NOT NULL DEFAULT 0,
  skipped_answers integer NOT NULL DEFAULT 0,
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON quiz_attempts
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access"
  ON quiz_attempts
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_completed_at ON quiz_attempts(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_topic ON quiz_attempts(topic);
