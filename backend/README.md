# MoneyVerse Backend API

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm

### Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment**
   - Update `.env` file with your MongoDB URI and JWT secret
   - For local MongoDB: `mongodb://localhost:27017/moneyverse`
   - For MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/moneyverse`

3. **Start MongoDB** (if local)
   ```bash
   # Windows
   mongod

   # macOS/Linux
   brew services start mongodb-community
   ```

4. **Start the Server**
   ```bash
   npm start        # Production
   npm run dev      # Development (with auto-reload)
   ```

The API will run on `http://localhost:5000`

## API Endpoints

### Authentication
- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/login` - Login user
- **GET** `/api/auth/me` - Get current user (requires token)

### Expenses
- **POST** `/api/expenses` - Add expense (requires token)
- **GET** `/api/expenses` - Get all expenses (requires token)
- **GET** `/api/expenses/today` - Get today's expenses (requires token)
- **DELETE** `/api/expenses/:id` - Delete expense (requires token)

### User Settings
- **GET** `/api/user/profile` - Get user profile (requires token)
- **PUT** `/api/user/settings` - Update user settings (requires token)
- **POST** `/api/user/reset` - Reset user data (requires token)

### Goals
- **GET** `/api/goals` - Get user goal (requires token)
- **PUT** `/api/goals` - Update goal (requires token)

### Trading
- **GET** `/api/trading/account` - Get trading account (requires token)
- **POST** `/api/trading/buy` - Buy stock (requires token)
- **POST** `/api/trading/sell` - Sell stock (requires token)

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_token_here>
```

## Database Models

### User
- username (unique)
- email (unique)
- password (hashed)
- dailyBudget
- monthlyBudget
- wallet
- xp
- goal (object with name, target, saved)
- habits
- challenges

### Expense
- userId (reference to User)
- amount
- category
- mood
- note
- date

### Trading
- userId (reference to User)
- portfolio (map of stocks)
- wallet
- trades (array of transactions)

## Notes
- Passwords are hashed using bcryptjs
- Tokens expire after 7 days by default
- CORS is enabled for frontend communication
- Error handling middleware included
