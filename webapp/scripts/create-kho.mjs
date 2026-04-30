import pg from 'pg';

const { Client } = pg;

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'hongdang2@',
  database: process.env.DB_NAME || 'kho_management',
};

async function main() {
  const client = new Client(config);
  await client.connect();

  const existing = await client.query(
    'SELECT id, ten_kho, created_at FROM kho ORDER BY created_at DESC LIMIT 1'
  );

  if (existing.rows.length) {
    console.log(
      JSON.stringify(
        { created: false, kho: existing.rows[0], note: 'Kho đã tồn tại, dùng kho mới nhất.' },
        null,
        2
      )
    );
    await client.end();
    return;
  }

  const inserted = await client.query(
    "INSERT INTO kho (ten_kho, dia_chi) VALUES ($1, $2) RETURNING id, ten_kho, dia_chi, created_at",
    ['Kho test', 'Địa chỉ test']
  );

  console.log(JSON.stringify({ created: true, kho: inserted.rows[0] }, null, 2));
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

