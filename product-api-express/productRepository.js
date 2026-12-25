const pool = require('mysql2/promise').createPool({
  host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'lab', password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'products', decimalNumbers: true
});

exports.getAll = async () => (await pool.query('SELECT * FROM products ORDER BY id'))[0];
exports.getById = async id => (await pool.execute('SELECT * FROM products WHERE id = ?', [id]))[0][0];
exports.create = async (name, price) => {
  const [result] = await pool.execute('INSERT INTO products (name, price) VALUES (?, ?)', [name, price]);
  return {id: result.insertId, name, price};
};
