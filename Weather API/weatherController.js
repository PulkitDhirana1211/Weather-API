const axios = require('axios');
const redisClient = require('./redisClient');

exports.getWeather = async (req, res) => {
    const { location, date } = req.params;
    const cacheKey = `weather:${location}:${date}`
    try {
        const cachedData = await redisClient.get(cacheKey);

        if (cachedData) {
            console.log("Returning from cache");
            return res.status(200).json({
                status: "success",
                source: "cache",
                data: JSON.parse(cachedData)
            })
        }
        const weatherData = await axios.get(`${process.env.WEATHER_API_BASE_URL}${location}/${date}`,
            {
                params: {
                    key: process.env.WEATHER_API_KEY
                }
            }
        )

        await redisClient.setEx(cacheKey, 3600, JSON.stringify(weatherData.data));
        return res.status(200).json({
            status: "success",
            data: weatherData.data
        })
    } catch (error) {
        return res.status(404).json({
            status: "Fail",
            message: error.message
        })
    }
}

exports.clearAllCache = async (req, res) => {
    try {
        if (redisClient.isReady) {
            const keys = redisClient.keys('weather:*');
            if (keys.length > 0) {
                await redisClient.del(keys);
                return res.status(200).json({
                    status: "success",
                    message: `Cleared ${keys.length} cache entries`
                })
            }
            return res.status(200).json({
                status: "success",
                message: "No cache to clear"
            })
        }
        return res.status(503).json({
            status: "Error",
            message: "Reddis not available"
        })
    } catch (error) {
        return res.status(500).json({
            status: "Fail",
            message: error.message
        })
    }
}