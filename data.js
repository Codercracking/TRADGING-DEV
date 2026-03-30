├── src/
│   ├── config/         # Database and Environment configs
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Auth, Validation, Rate limiting
│   ├── models/         # Sequelize models
│   ├── routes/         # API Route definitions
│   ├── services/       # Trading engine & Market data logic
│   ├── websocket/      # Socket.io setup
│   └── app.js          # Entry point
├── .env                # Environment variables
└── package.json```

### 1. Database Schema (Sequelize Models)

```javascript
// src/models/index.js
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize(process.env.DATABASE_URL);const User = sequelize.define('User', {
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('user', 'admin'), defaultValue: 'user' },
    isVerified: { type: DataTypes.BOOLEAN, defaultValue: false }
});

const Account = sequelize.define('Account', {
    balance: { type: DataTypes.DECIMAL('18', '4'), defaultValue: 10000.00 }, // Demo balance    leverage: { type: DataTypes.INTEGER, defaultValue: 100 },
    type: { type: DataTypes.ENUM('demo', 'live'), defaultValue: demo }
});

const ForexPair = sequelize.define('ForexPair', {
    symbol: { type: DataTypes.STRING, unique: true }, // e.g., EURUSD
    spread: { type: DataTypes.FLOAT, defaultValue: 0.0002 },
    minLotSize: { type: DataTypes.FLOAT, defaultValue: 0.01 }
});

const Trade = sequelize.define('Trade', {
    type: { type: DataTypes.ENUM('buy', 'sell'), allowNull: false },    openPrice: { type: DataTypes.DECIMAL(18, 6) },
    closePrice: { type: DataTypes.DECIMAL(18, 6) },
    volume: { type: DataTypes.FLOAT }, // Lots
    sl: { type: DataTypes.DECIMAL(18, 6) },
    tp: { type: DataTypes.DECIMAL(18, 6) },
    status: { type: DataTypes.ENUM('open', 'closed'), defaultValue: 'open' },
    pl: { type: DataTypes.DECIMAL(18, 4), defaultValue: 0 }
});

User.hasOne(Account);
Account.belongsTo(User);
Account.hasMany(Trade);
Trade.belongsTo(ForexPair);

module.exports = { sequelize, User, Account, ForexPair, Trade };