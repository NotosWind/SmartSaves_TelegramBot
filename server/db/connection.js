require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const { getDb } = require('../../db/init');

module.exports = getDb;
