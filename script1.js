// src/services/tradingService.js
const { Trade, Account } = require('../models');class TradingService {
    async openPosition(accountId, pairId, { type, volume, openPrice, sl, tp }) {
        const account = await Account.findByPk(accountId);
        // Basic Margin Check (Simplified)
        const requiredMargin = (volume * 100000) / account.leverage; 
        if (account.balance < requiredMargin) throw new Error("Insufficient Margin");

        return await Trade.create({
            AccountId: accountId,
            ForexPairId: pairId,
            type,
            volume,
            openPrice,
            sl,
            tp,
            status: 'open'
        });
    }

    async calculatePL(trade, currentPrice) {
        const multiplier = trade.type === 'buy' ? 1 : -1;
        const pipValue = 10; // Standard lot pip value approx
        const diff = (currentPrice - trade.openPrice) * multiplier;
        return diff * trade.volume * 100000;
    }
}

module.exports = new TradingService();