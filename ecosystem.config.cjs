const path = require('node:path');

module.exports = {
	apps: [
		{
			name: 'lichenic-api',
			cwd: __dirname,
			script: path.join(__dirname, 'dist/server.js'),
			interpreter: 'node',
			instances: 1,
			exec_mode: 'fork',
			autorestart: true,
			watch: false,
			max_memory_restart: '512M',
			env: {
				NODE_ENV: 'production',
				PORT: '3011'
			}
		}
	]
};
