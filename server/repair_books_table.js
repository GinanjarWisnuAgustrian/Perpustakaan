import pool from './db.js';

const repairTable = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Connected to database.');

        const columnsToAdd = [
            { name: 'language', def: "VARCHAR(50) DEFAULT 'English'" },
            { name: 'publication_year', def: "INT" },
            { name: 'publisher', def: "VARCHAR(255)" },
            { name: 'status', def: "VARCHAR(50) DEFAULT 'available'" },
            { name: 'shelf_location', def: "VARCHAR(100)" }
        ];

        // Get existing columns
        const [rows] = await connection.query('DESCRIBE books');
        const existingInfo = rows.map(r => r.Field);
        console.log('Existing columns:', existingInfo);

        for (const col of columnsToAdd) {
            if (!existingInfo.includes(col.name)) {
                console.log(`Adding column: ${col.name}`);
                try {
                    await connection.query(`ALTER TABLE books ADD COLUMN ${col.name} ${col.def}`);
                    console.log(`Successfully added ${col.name}`);
                } catch (err) {
                     console.error(`Failed to add ${col.name}:`, err.message);
                }
            } else {
                console.log(`Column ${col.name} already exists.`);
            }
        }

        connection.release();
        console.log('Repair complete.');
        process.exit(0);
    } catch (error) {
        console.error('Repair failed:', error);
        process.exit(1);
    }
};

repairTable();
