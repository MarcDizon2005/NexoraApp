const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

function loadEnvFromFile() {
  if (process.env.DATABASE_URL) return;

  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    if (!line || line.trim().startsWith('#')) continue;
    const match = line.match(/^([^=]+)=(.*)$/);
    if (!match) continue;

    const key = match[1].trim();
    let value = match[2].trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function ensureTeacher() {
  loadEnvFromFile();

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Add it to backend/.env or export it before running this script.',
    );
  }

  // --- Teacher account details ---
  const teacherEmail = process.env.TEACHER_EMAIL || 'teacher@gmail.com';
  const teacherPassword = process.env.TEACHER_PASSWORD || 'Teacher@123';
  const teacherFirstName = process.env.TEACHER_FIRST_NAME || 'Jane';
  const teacherMiddleName = process.env.TEACHER_MIDDLE_NAME || null;
  const teacherLastName = process.env.TEACHER_LAST_NAME || 'Doe';

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    await pool.query('BEGIN');

    // --- Get or create teacher role ---
    const roleResult = await pool.query(
      'SELECT id FROM roles WHERE name = $1',
      ['teacher'],
    );

    let roleId = roleResult.rows[0]?.id;
    if (!roleId) {
      const insertedRole = await pool.query(
        'INSERT INTO roles (name, description) VALUES ($1, $2) RETURNING id',
        ['teacher', 'Teacher role'],
      );
      roleId = insertedRole.rows[0].id;
    }

    // --- Check if teacher user exists ---
    const existingUserResult = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [teacherEmail],
    );

    let userId = existingUserResult.rows[0]?.id;
    if (!userId) {
      const passwordHash = await bcrypt.hash(teacherPassword, 10);

      const insertedUser = await pool.query(
        `INSERT INTO users
          (email, password, first_name, middle_name, last_name, account_status, is_email_verified)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [
          teacherEmail,
          passwordHash,
          teacherFirstName,
          teacherMiddleName,
          teacherLastName,
          'ACTIVE',
          true, // Verified by default
        ],
      );

      userId = insertedUser.rows[0].id;
    }

    // --- Assign role to teacher ---
    const userRoleResult = await pool.query(
      'SELECT 1 FROM user_roles WHERE user_id = $1 AND role_id = $2',
      [userId, roleId],
    );

    if (userRoleResult.rowCount === 0) {
      await pool.query(
        'INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES ($1, $2, $3)',
        [userId, roleId, 'SYSTEM'],
      );
    }

    await pool.query('COMMIT');

    console.log('Teacher account is ready.');
    console.log(`Email: ${teacherEmail}`);
    if (!process.env.TEACHER_PASSWORD) {
      console.log(`Password: ${teacherPassword}`);
    }
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  } finally {
    await pool.end();
  }
}

ensureTeacher().catch((error) => {
  console.error('Failed to create teacher account:', error.message);
  process.exitCode = 1;
});
