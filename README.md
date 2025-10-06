# Mini Wallet Application

A high-performance digital wallet application built with Laravel and Vue.js, featuring real-time money transfers with comprehensive security and scalability considerations.

## 🚀 Features

- **Secure Authentication**: User registration and login with Laravel Sanctum
- **Real-time Money Transfers**: Instant transfers with 1.5% commission
- **High Concurrency Support**: Database-level locking for race condition prevention
- **Real-time Updates**: Live transaction notifications via Pusher
- **Modern UI**: Beautiful, responsive Vue.js frontend with Composition API
- **Scalable Architecture**: Optimized for millions of transactions
- **Data Integrity**: Atomic transactions with rollback support

## 🏗️ Architecture

### Backend (Laravel)

- **Framework**: Laravel 12.x
- **Authentication**: Laravel Sanctum
- **Database**: SQLite (easily configurable for MySQL/PostgreSQL)
- **Real-time**: Pusher integration
- **API**: RESTful API with comprehensive validation

### Frontend (Vue.js)

- **Framework**: Vue 3 with Composition API
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Real-time**: Pusher.js
- **Styling**: Modern CSS with responsive design

## 📋 Prerequisites

- PHP 8.4+
- Composer
- Node.js 18+
- npm
- Pusher account (for real-time features)

## 🛠️ Installation

### Backend Setup

1. **Navigate to the backend directory:**

   ```bash
   cd mini-wallet-backend
   ```

2. **Install dependencies:**

   ```bash
   composer install
   ```

3. **Environment configuration:**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Database setup:**

   ```bash
   php artisan migrate
   php artisan db:seed
   ```

5. **Configure Pusher (optional for real-time features):**
   Update your `.env` file with Pusher credentials:

   ```env
   BROADCAST_CONNECTION=pusher
   PUSHER_APP_ID=your-app-id
   PUSHER_APP_KEY=your-app-key
   PUSHER_APP_SECRET=your-app-secret
   PUSHER_APP_CLUSTER=mt1
   ```

6. **Start the Laravel server:**
   ```bash
   php artisan serve
   ```

### Frontend Setup

1. **Navigate to the frontend directory:**

   ```bash
   cd mini-wallet-frontend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

## 🧪 Test Users

The application comes with pre-seeded test users:

| Name        | Email             | Password | Initial Balance |
| ----------- | ----------------- | -------- | --------------- |
| John Doe    | john@example.com  | password | $1,000.00       |
| Jane Smith  | jane@example.com  | password | $500.00         |
| Bob Johnson | bob@example.com   | password | $250.00         |
| Alice Brown | alice@example.com | password | $750.00         |

## 🔧 API Endpoints

### Authentication

- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user` - Get authenticated user

### Transactions

- `GET /api/transactions` - Get transaction history
- `POST /api/transactions` - Create new transaction
- `GET /api/transactions/{id}` - Get specific transaction

## 💰 Business Logic

### Commission Structure

- **Commission Rate**: 1.5% of transfer amount
- **Example**: Sending $100.00
  - Total debited from sender: $101.50
  - Amount credited to receiver: $100.00
  - Commission: $1.50

### High Concurrency Handling

- **Database Transactions**: All operations are wrapped in database transactions
- **Row-level Locking**: Sender's balance is locked during transfer
- **Atomic Operations**: Either all operations succeed or all are rolled back
- **Race Condition Prevention**: `lockForUpdate()` prevents concurrent balance modifications

### Scalability Features

- **Optimized Queries**: Indexed database columns for fast lookups
- **Pagination**: Transaction history is paginated (20 items per page)
- **Efficient Balance Management**: Balance stored in users table, not calculated on-the-fly
- **Database Indexes**: Optimized for high-traffic scenarios

## 🔒 Security Features

- **Input Validation**: Comprehensive server-side validation
- **SQL Injection Prevention**: Eloquent ORM with parameterized queries
- **CSRF Protection**: Laravel's built-in CSRF protection
- **Authentication**: Secure token-based authentication
- **Authorization**: Users can only access their own transactions
- **Rate Limiting**: Built-in Laravel rate limiting (configurable)

## 🎨 Frontend Features

### User Interface

- **Modern Design**: Clean, professional interface
- **Responsive Layout**: Works on desktop and mobile devices
- **Real-time Updates**: Live transaction notifications
- **Form Validation**: Client-side and server-side validation
- **Loading States**: Visual feedback during operations

### User Experience

- **Intuitive Navigation**: Easy-to-use interface
- **Transaction History**: Complete transaction log with details
- **Balance Display**: Real-time balance updates
- **Error Handling**: Clear error messages and feedback
- **Success Notifications**: Confirmation of successful operations

## 🚀 Performance Optimizations

### Backend

- **Database Indexing**: Optimized indexes for fast queries
- **Query Optimization**: Efficient Eloquent relationships
- **Caching**: Laravel's built-in caching mechanisms
- **Connection Pooling**: Efficient database connections

### Frontend

- **Code Splitting**: Vite's automatic code splitting
- **Tree Shaking**: Unused code elimination
- **Asset Optimization**: Minified and compressed assets
- **Lazy Loading**: Components loaded on demand

## 🧪 Testing

### Backend Testing

```bash
cd mini-wallet-backend
php artisan test
```

### Frontend Testing

```bash
cd mini-wallet-frontend
npm run test
```

## 📊 Database Schema

### Users Table

- `id` - Primary key
- `name` - User's full name
- `email` - Unique email address
- `password` - Hashed password
- `balance` - Current wallet balance (decimal 15,2)
- `created_at`, `updated_at` - Timestamps

### Transactions Table

- `id` - Primary key
- `sender_id` - Foreign key to users table
- `receiver_id` - Foreign key to users table
- `amount` - Transfer amount (decimal 15,2)
- `commission_fee` - Commission charged (decimal 15,2)
- `total_debited` - Total amount debited (amount + commission)
- `status` - Transaction status (completed, failed, pending)
- `description` - Transaction description
- `created_at`, `updated_at` - Timestamps

## 🔧 Configuration

### Environment Variables

#### Backend (.env)

```env
APP_NAME="Mini Wallet"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
DB_DATABASE=/path/to/database.sqlite

BROADCAST_CONNECTION=pusher
PUSHER_APP_ID=your-app-id
PUSHER_APP_KEY=your-app-key
PUSHER_APP_SECRET=your-app-secret
PUSHER_APP_CLUSTER=mt1
```

#### Frontend (vite.config.js)

```javascript
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
```

## 🚀 Deployment

### Backend Deployment

1. Configure production database (MySQL/PostgreSQL)
2. Set up web server (Nginx/Apache)
3. Configure SSL certificates
4. Set up Pusher credentials
5. Run migrations and seeders

### Frontend Deployment

1. Build production assets: `npm run build`
2. Deploy to CDN or static hosting
3. Configure API endpoint URLs
4. Set up Pusher credentials

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🎯 Future Enhancements

- [ ] Multi-currency support
- [ ] Transaction categories and tags
- [ ] Advanced reporting and analytics
- [ ] Mobile app (React Native/Flutter)
- [ ] Blockchain integration
- [ ] Advanced security features (2FA, biometrics)
- [ ] Admin dashboard
- [ ] API rate limiting and monitoring
- [ ] Automated testing suite
- [ ] Performance monitoring and logging

---

**Built with ❤️ using Laravel and Vue.js**
