import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import mysql from 'mysql2/promise';

const SEED_PROJECTS = [
  {
    slug: 'yashodhan',
    name: 'Yashodhan',
    type: 'Residential',
    area: 'Vishnu Nagar, Palghar',
    homes: '2 BHK homes',
    bhk: ['2'],
    builder: '',
    description:
      'Explore Yashodhan and connect with Leela Realty for verified project information, current availability and site visits.',
    rera: null,
    qr_image: null,
    photos: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=88',
    ],
    cover_photo:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=88',
    status: 'Available',
    tag: 'Featured Residence',
    sort_order: 1,
  },
  {
    slug: 'kiara',
    name: 'Kiara',
    type: 'Residential',
    area: 'Palghar Boisar Road, Palghar West',
    homes: '2 and 3 BHK homes',
    bhk: ['2', '3'],
    builder: '',
    description:
      'Explore Kiara and connect with Leela Realty for verified project information, current availability and site visits.',
    rera: 'P99000080514',
    qr_image: null,
    photos: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=88',
    ],
    cover_photo:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=88',
    status: 'Available',
    tag: 'Residential',
    sort_order: 2,
  },
  {
    slug: 'aum-residences',
    name: 'Aum Residences',
    type: 'Residential',
    area: 'Mahim Road, Palghar',
    homes: '3 BHK homes',
    bhk: ['3'],
    builder: '',
    description:
      'Explore Aum Residences and contact Leela Realty for verified project information and the latest availability.',
    rera: 'P99000080307',
    qr_image: null,
    photos: [
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=88',
    ],
    cover_photo:
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=88',
    status: 'Available',
    tag: 'Residential',
    sort_order: 3,
  },
  {
    slug: 'fia-aangan',
    name: 'Fia Aangan',
    type: 'Residential',
    area: 'Mahim Road, Palghar West',
    homes: '1 and 2 BHK homes, shops',
    bhk: ['1', '2', 'shop'],
    builder: '',
    description:
      'Explore Fia Aangan and speak with the Leela Realty team for verified project details, current availability and site visits.',
    rera: 'P99000080476',
    qr_image: null,
    photos: [
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=88',
    ],
    cover_photo:
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=88',
    status: 'Available',
    tag: 'Residential',
    sort_order: 4,
  },
  {
    slug: 'jeevika-heights',
    name: 'Jeevika Heights',
    type: 'Residential',
    area: 'Navali, Palghar East',
    homes: '1 and 2 BHK homes, shops',
    bhk: ['1', '2', 'shop'],
    builder: '',
    description:
      'Explore Jeevika Heights and contact Leela Realty for verified project information and the latest availability.',
    rera: 'P99000052500',
    qr_image: null,
    photos: [
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=88',
    ],
    cover_photo:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=88',
    status: 'Available',
    tag: 'Residential',
    sort_order: 5,
  },
  {
    slug: 'shops-and-commercial',
    name: 'Shops and commercial',
    type: 'Commercial',
    area: 'Palghar',
    homes: 'Spaces for your business',
    bhk: ['shop'],
    builder: '',
    description:
      'Explore Leela Realty commercial opportunities for shops and business requirements, then contact the team for current options.',
    rera: null,
    qr_image: null,
    photos: [
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1800&q=88',
    ],
    cover_photo:
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1800&q=88',
    status: 'Available',
    tag: 'Commercial',
    sort_order: 6,
  },
];

async function run() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = Number(process.env.DB_PORT || '3306');
  const database = process.env.DB_NAME || 'leela_realty';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD ?? '';

  if (!/^[a-zA-Z0-9_]+$/.test(database)) {
    throw new Error('DB_NAME must contain only letters, numbers, and underscores.');
  }

  let connection;
  try {
    const bootstrapConn = await mysql.createConnection({
      host,
      port,
      user,
      password,
    });
    try {
      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    } finally {
      await bootstrapConn.end();
    }
  } catch (err) {
    console.warn(
      `Skipping CREATE DATABASE (${err instanceof Error ? err.message : String(err)}); connecting directly to "${database}"...`
    );
  }

  connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    multipleStatements: true,
  });

  try {
    const schemaPath = path.resolve(process.cwd(), 'db', 'schema.sql');
    const schemaSql = await fs.readFile(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log('Verified tables: projects, enquiries');

    const [rows] = await connection.query('SELECT COUNT(*) AS count FROM projects');
    const existingCount = Array.isArray(rows) && rows[0] ? Number(rows[0].count) : 0;

    if (existingCount === 0) {
      for (const project of SEED_PROJECTS) {
        await connection.execute(
          `INSERT INTO projects
            (slug, name, type, area, homes, bhk, builder, description, rera, qr_image, photos, cover_photo, status, tag, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            project.slug,
            project.name,
            project.type,
            project.area,
            project.homes,
            JSON.stringify(project.bhk),
            project.builder,
            project.description,
            project.rera,
            project.qr_image,
            JSON.stringify(project.photos),
            project.cover_photo,
            project.status,
            project.tag,
            project.sort_order,
          ]
        );
      }
      console.log(`Seeded ${SEED_PROJECTS.length} initial projects into "${database}".`);
    } else {
      console.log(`Projects table already contains ${existingCount} rows; skipping seed.`);
    }
  } finally {
    await connection.end();
  }
}

run().catch((err) => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
