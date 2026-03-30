// src/routes/marketRoutes.js
const express = require('express');
const router = express.Router();
const { PriceHistory, ForexPair } = require('../models');
const { Op } = require('sequelize');

// GET /api/market/history/:symbol?interval=1m&limit=100
router.get('/history/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const { limit = 100 } = req.query;

        const history = await PriceHistory.findAll({
            where: { symbol },
            limit: parseInt(limit),
            order: [['timestamp', 'DESC']],
            attributes: ['timestamp', 'open', 'high', 'low', 'close']
        });        // Format for TradingView Lightweight Charts (Time must be in seconds)
        const formattedData = history.reverse().map(point => ({
            time: Math.floor(new Date(point.timestamp).getTime() / 1000),
            open: parseFloat(point.open),
            high: parseFloat(point.high),            
            low: parseFloat(point.low),
            close: parseFloat(point.close)
        }));

        res.json(formattedData);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch history" });
    }
});

module.exports = router;
```### 2. Live Price API (WebSocket)
Using **Socket.io**, this pushes the "Live Tick" to all connected clients.
```javascript
// src/websocket/marketData.js
const socketIo = require('socket.io');

const initMarketData = (server) => {
    const io = socketIo(server, { cors: { origin: "*" } });

    // Simulation Loop: Generates a new tick every 1 second
    setInterval(async () => {
        const symbols = ['EURUSD', 'GBPUSD', 'USDJPY'];
        const updates = {};

        symbols.forEach(symbol => {
            // Generate mock volatility
            const change = (Math.random() - 0.5) * 0.0005;
            const basePrice = symbol === 'USDJPY' ? 149.50 : 1.0850;
            const newPrice = (basePrice + change).toFixed(symbol === 'USDJPY' ? 3 : 5);
            
            updates[symbol] = {
                price: parseFloat(newPrice),
                bid: parseFloat(newPrice),
                ask: parseFloat(newPrice) + 0.0002, // 2 pip spread
                timestamp: Math.floor(Date.now() / 1000)
            };
        });

        // Broadcast to all connected traders
        io.emit('market_tick', updates);
    }, 1000);

    io.on('connection', (socket) => {
        console.log('Client connected to market stream:', socket.id);
    });
};

module.exports = intMarketData;