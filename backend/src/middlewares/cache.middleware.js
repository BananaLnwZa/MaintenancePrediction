const NodeCache = require("node-cache");

// default TTL 5 นาที
const cache = new NodeCache({ stdTTL: 300 });

const cacheMiddleware = (key) => {
    return (req, res, next) => {
        // รวม query string เข้าไปใน key ด้วย
        const cacheKey = key + ":" + JSON.stringify(req.query);

        const cachedData = cache.get(cacheKey);

        if (cachedData) {
            return res.json(cachedData);
        }

        // ดัก res.json
        const originalJson = res.json.bind(res);

        res.json = (body) => {
            cache.set(cacheKey, body);
            return originalJson(body);
        };

        next();
    };
};

module.exports = cacheMiddleware;