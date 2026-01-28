const express = require('express');
const rateLimit = require('express-rate-limit');
const weatherRoutes = require('./weatherRoutes');

const weatherLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 5,
    message: {
        status: 'error',
        message: 'Too many requests. Please try again in 10 minutes'
    }
})

const app = express();

app.use(express.json());

app.use((req, res, next) => {
    console.log('Hello from the server 😁');
    next();
})

app.use('/weather', weatherLimiter, weatherRoutes)

module.exports = app