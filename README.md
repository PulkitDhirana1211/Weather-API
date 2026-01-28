# Weather API with Redis Caching

A Node.js/Express weather API that fetches real-time weather data from Visual Crossing API with Redis caching implementation for improved performance and reduced API calls.

## ✨ Features

- 🌤️ Fetch weather data from Visual Crossing API
- ⚡ Redis caching for improved performance
- 🛡️ Rate limiting to prevent API abuse
- 🔄 Automatic cache expiration (1 hour)
- 🧹 Automatic cache clearing on server shutdown
- 📝 Comprehensive error handling
- 🔐 Environment variable configuration
- 🚀 RESTful API design

## Project link: https://roadmap.sh/projects/weather-api-wrapper-service

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** (v6 or higher)
- **Redis** (v5 or higher)

### Installing Redis

**macOS:**
```bash
brew install redis
brew services start redis
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install redis-server
sudo service redis-server start
```

**Windows:**
- Download from [Redis GitHub Releases](https://github.com/microsoftarchive/redis/releases)
- Or use WSL (Windows Subsystem for Linux)

## 🚀 Installation

1. **Clone the repository:**
```bash
git clone <your-repo-url>
cd weather-api
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create configuration file:**
Create a `config.env` file in the root directory:
```env
WEATHER_API_BASE_URL=https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/
WEATHER_API_KEY=your_visual_crossing_api_key_here
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3000
```

4. **Get your Visual Crossing API Key:**
- Visit [Visual Crossing Weather API](https://www.visualcrossing.com/weather-api)
- Sign up for a free account
- Copy your API key and paste it in `config.env`

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `WEATHER_API_BASE_URL` | Visual Crossing API base URL | Required |
| `WEATHER_API_KEY` | Your Visual Crossing API key | Required |
| `REDIS_HOST` | Redis server host | localhost |
| `REDIS_PORT` | Redis server port | 6379 |
| `PORT` | Application port | 3000 |

## 🎯 Usage

### Start the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### Stop the Server

Press `Ctrl+C` to gracefully shutdown the server. This will:
- Close all active connections
- Clear all cached weather data
- Disconnect from Redis

## 🔌 API Endpoints

### Get Weather Data

**Endpoint:** `GET /weather/:location/:date`

**Parameters:**
- `location` (string): City name or location (e.g., "Mexico", "London", "New York")
- `date` (string): Date in YYYY-MM-DD format (e.g., "2025-06-12")

**Example Request:**
```bash
curl http://localhost:3000/weather/Mexico/2025-06-12
```

**Success Response (200 OK):**
```json
{
  "status": "success",
  "source": "cache",
  "data": {
    "queryCost": 1,
    "latitude": 19.4326,
    "longitude": -99.1332,
    "resolvedAddress": "Mexico City, Mexico",
    "address": "Mexico",
    "timezone": "America/Mexico_City",
    "days": [
      {
        "datetime": "2025-06-12",
        "tempmax": 75.2,
        "tempmin": 55.4,
        "temp": 65.3,
        "conditions": "Partially cloudy"
      }
    ]
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "status": "Fail",
  "message": "Location not found"
}
```

**Rate Limit Response (429 Too Many Requests):**
```json
{
  "status": "error",
  "message": "Too many requests. Please try again in 10 minutes"
}
```

## 📁 Project Structure
```
weather-api/
├── server.js              # Entry point & server initialization
├── app.js                 # Express app configuration
├── redisClient.js         # Redis client setup
├── weatherRoutes.js       # Route definitions
├── weatherController.js   # Business logic & API calls
├── config.env            # Environment variables (not in git)
├── package.json          # Dependencies & scripts
├── .gitignore           # Git ignore rules
└── README.md            # Project documentation
```

## 🔧 How It Works

### Request Flow

1. **User Request**: Client sends GET request to `/weather/:location/:date`
2. **Rate Limiting**: Express rate limiter checks request count
3. **Cache Check**: System checks Redis for cached data
   - **Cache HIT**: Returns cached data immediately
   - **Cache MISS**: Proceeds to API call
4. **API Call**: Fetches fresh data from Visual Crossing API
5. **Cache Update**: Stores data in Redis with 1-hour expiration
6. **Response**: Returns weather data to client

### Caching Flow Diagram
```
User Request
     ↓
Rate Limiter
     ↓
Redis Cache Check
     ├─→ Cache HIT → Return Cached Data (Fast ⚡)
     └─→ Cache MISS → Fetch from API
                         ↓
                    Store in Cache (EX 3600s)
                         ↓
                    Return Fresh Data
```

## 🛠️ Technologies Used

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Redis** - In-memory caching
- **Axios** - HTTP client for API requests
- **express-rate-limit** - Rate limiting middleware
- **dotenv** - Environment variable management

## 🛡️ Rate Limiting

The API implements rate limiting to prevent abuse:

- **Window**: 10 minutes
- **Max Requests**: 5 per window per IP
- **Response**: 429 status code with retry message

You can adjust these settings in `app.js`:
```javascript
const weatherLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 5,                    // 5 requests per window
    message: {
        status: 'error',
        message: 'Too many requests. Please try again in 10 minutes'
    }
});
```

## 💾 Caching Strategy

### Cache Key Format
```
weather:{location}:{date}
```

**Examples:**
- `weather:Mexico:2025-06-12`
- `weather:London:2025-07-20`

### Cache Expiration
- **TTL (Time To Live)**: 3600 seconds (1 hour)
- **Auto-cleanup**: Redis automatically removes expired keys
- **Manual cleanup**: All cache cleared on server shutdown

### Why 1 Hour?
Weather data changes gradually, so a 1-hour cache provides:
- ✅ Reduced API calls (cost savings)
- ✅ Faster response times
- ✅ Fresh enough data for most use cases

## ⚠️ Error Handling

The API handles various error scenarios:

| Error Type | Status Code | Description |
|------------|-------------|-------------|
| Invalid Location | 404 | Location not found in Visual Crossing API |
| API Failure | 500 | Visual Crossing API down or error |
| Rate Limit Exceeded | 429 | Too many requests |
| Redis Unavailable | 200 | Falls back to API (no cache) |
| Invalid Date Format | 400 | Date must be YYYY-MM-DD |

## 🧪 Testing

### Manual Testing

**Test cache behavior:**
```bash
# First request (cache miss - slower)
time curl http://localhost:3000/weather/Mexico/2025-06-12

# Second request (cache hit - faster)
time curl http://localhost:3000/weather/Mexico/2025-06-12
```

**Test rate limiting:**
```bash
# Send 6 requests quickly
for i in {1..6}; do
  curl http://localhost:3000/weather/Mexico/2025-06-12
  echo "\nRequest $i completed"
done
```

**Test different locations:**
```bash
curl http://localhost:3000/weather/London/2025-06-12
curl http://localhost:3000/weather/Tokyo/2025-06-12
curl http://localhost:3000/weather/Paris/2025-06-12
```

### Verify Redis Cache

**Check cached keys:**
```bash
redis-cli KEYS "weather:*"
```

**Check specific cache:**
```bash
redis-cli GET "weather:Mexico:2025-06-12"
```

**Check TTL (time to live):**
```bash
redis-cli TTL "weather:Mexico:2025-06-12"
```

## 🔍 Troubleshooting

### Redis Connection Error

**Problem:** `Redis error ECONNREFUSED`

**Solution:**
```bash
# Check if Redis is running
redis-cli ping
# Should return "PONG"

# If not running, start Redis
brew services start redis  # macOS
sudo service redis-server start  # Linux
```

### API Key Invalid

**Problem:** `401 Unauthorized` or `Invalid API key`

**Solution:**
- Verify your API key in `config.env`
- Check if you've exceeded Visual Crossing's free tier limits
- Get a new API key from [Visual Crossing](https://www.visualcrossing.com/weather-api)

### Rate Limit Too Strict

**Problem:** Getting rate limited too quickly

**Solution:**
Adjust rate limiter in `app.js`:
```javascript
const weatherLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Increase to 15 minutes
    max: 20,                   // Increase to 20 requests
});
```

### Cache Not Working

**Problem:** Every request hits the API (no cache)

**Solution:**
1. Check Redis connection: `redis-cli ping`
2. Check logs for Redis errors
3. Verify `redisClient.isReady` returns `true`
4. Check if cache keys exist: `redis-cli KEYS "weather:*"`

## 📝 Scripts

Add these to `package.json`:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "node test-rate-limit.js"
  }
}
```

Install nodemon for development:
```bash
npm install --save-dev nodemon
```
