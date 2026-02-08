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

async function setupAccounts() {
  loadEnvFromFile();

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Add it to backend/.env or export it before running this script.',
    );
  }

  const accountsData = [
    {
      email: 'admin@gmail.com',
      password: 'Admin@123',
      firstName: 'Admin',
      middleName: null,
      lastName: 'User',
      role: 'admin',
    },
    {
      email: 'student@gmail.com',
      password: 'Student@123',
      firstName: 'John',
      middleName: 'Doe',
      lastName: 'Student',
      role: 'student',
    },
    {
      email: 'teacher@gmail.com',
      password: 'Teacher@1234',
      firstName: 'Jane',
      middleName: 'Marie',
      lastName: 'Teacher',
      role: 'teacher',
    },
  ];

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    for (const account of accountsData) {
      console.log(`\nProcessing ${account.role} account...`);

      await pool.query('BEGIN');

      // Get or create role
      const roleResult = await pool.query(
        'SELECT id FROM roles WHERE name = $1',
        [account.role],
      );

      let roleId = roleResult.rows[0]?.id;
      if (!roleId) {
        const insertedRole = await pool.query(
          'INSERT INTO roles (name, description) VALUES ($1, $2) RETURNING id',
          [account.role, `${account.role.charAt(0).toUpperCase() + account.role.slice(1)} role`],
        );
        roleId = insertedRole.rows[0].id;
        console.log(`  ✓ Created ${account.role} role`);
      }

      // Check if user already exists
      const existingUserResult = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [account.email],
      );

      let userId = existingUserResult.rows[0]?.id;
      if (!userId) {
        const passwordHash = await bcrypt.hash(account.password, 10);

        const insertedUser = await pool.query(
          `INSERT INTO users
            (email, password, first_name, middle_name, last_name, account_status, is_email_verified)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id`,
          [
            account.email,
            passwordHash,
            account.firstName,
            account.middleName,
            account.lastName,
            'ACTIVE',
            true,
          ],
        );

        userId = insertedUser.rows[0].id;
        console.log(`  ✓ Created user account: ${account.email}`);
      }

      // Assign role to user if not already assigned
      const userRoleResult = await pool.query(
        'SELECT 1 FROM user_roles WHERE user_id = $1 AND role_id = $2',
        [userId, roleId],
      );

      if (userRoleResult.rowCount === 0) {
        await pool.query(
          'INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES ($1, $2, $3)',
          [userId, roleId, 'SYSTEM'],
        );
        console.log(`  ✓ Assigned ${account.role} role to user`);
      }

      await pool.query('COMMIT');
      console.log(`  ✓ ${account.role.toUpperCase()} account is ready!`);
      console.log(`     Email: ${account.email}`);
      console.log(`     Password: ${account.password}`);
    }

    console.log('\n✅ All accounts have been set up successfully!\n');
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  } finally {
    await pool.end();
  }
}

setupAccounts().catch((error) => {
  console.error('Failed to set up accounts:', error.message);
  process.exitCode = 1;
});
