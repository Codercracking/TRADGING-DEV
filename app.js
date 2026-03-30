const http = require('http');
const rateLimit = require('express-rate-limit');
const { sequelize } = require('./models');
const initMarketData = require('./websocket/marketData');
const tradeRoutes = require('./routes/tradeRoutes');

const app = express();
const server = http.createServer(app);

// Security & Middleware
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));// Routes
app.use('/api/trade', tradeRoutes);

// Initialize WebSocket
initMarketData(server);

// DB Sync & Start
sequelize.sync().then(() => {
    server.listen(5000, () => console.log('Server running on port 5000'));
});
