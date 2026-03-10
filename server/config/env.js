require('dotenv').config();

module.exports = {
    COHERE_API_KEY: process.env.COHERE_API_KEY,
    PORT: process.env.PORT || 3000
};
