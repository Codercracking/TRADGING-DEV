// src/websocket/marketData.js
const socketIo = require('socket.io');

const initMarketData = (server) => {
    const io = socketIo(server, { cors: { origin: "*" } });

    // Simulate Price Feeds
    setInterval(() => {
        const prices = {
            EURUSD: (1.0850 + Math.random() * 0.001).toFixed(5),
            GBPUSD: (1.2640 + Math.random() * 0.001).toFixed(5),
            USDJPY: (149.50 + Math.random() * 0.1).toFixed(3)
        };
        io.emit('priceUpdate', prices);    }, 1000);

    return io;
};

module.exports = initMarketData;