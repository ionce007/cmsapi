//import mysql from 'mysql2/promise';
require('dotenv').config();

const { Sequelize } = require('sequelize');

let sequelize;
const dbConfig = {
    charset: 'utf8mb4',
    timezone: '+08:00',
    connectionLimit: 10,
    acquireTimeout: 60000,
    //timeout: 60000,
    //reconnect: true
};

const cfg = {
    port: process.env.PORT || 3000,
    sessionSecret: process.env.SESSION_SECRET,
    db: {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        username: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME,
        dialect: 'mysql',
        dialectModule: require('mysql2'), // 可以强制手动注入，绕开sequelize自动查找逻辑
        pool: { max: 5, min: 0, acquire: 30000, idle: 3000 }
    }
};

sequelize = new Sequelize(
    cfg.db.database,
    cfg.db.username,
    cfg.db.password,
    {
        ...dbConfig,
        host: cfg.db.host,
        port: cfg.db.port,
        dialect: cfg.db.dialect,
        pool: cfg.db.pool,
        logging: false
    }
);

// 使用 authenticate 检查连接
/*
sequelize.authenticate()
    .then(() => {
        console.log('数据库连接成功');
    })
    .catch(err => {
        console.error('数据库连接失败:', err);
    });
*/
module.exports = sequelize;