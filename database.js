const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres.pntfbytfpwxkwvhlvylz:Erp2025@Masry@aws-1-eu-central-1.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('خطأ في الاتصال:', err.message);
  } else {
    console.log('✅ تم الاتصال بقاعدة البيانات بنجاح!');
    release();
  }
});

module.exports = pool;