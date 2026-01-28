const redis = require('redis');

const client = redis.createClient();

client.on('error', (err) => {
    console.error('Redis error', err);
});

(async () => {
    try {
        await client.connect();
    } catch (error) {
        console.log('Unable to connect to redis', error.message);
    }
})();

module.exports = client;