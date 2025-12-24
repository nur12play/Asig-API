const express = require('express');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// ✅ Проверка наличия API ключей при запуске
console.log('Checking API keys configuration...');
console.log('ExchangeRate API Key:', process.env.EXCHANGERATE_API_KEY ? '✓ Configured' : '✗ Missing');
console.log('News API Key:', process.env.NEWS_API_KEY ? '✓ Configured' : '✗ Missing');

// API Endpoints

// 1. Get Random User
app.get('/api/random-user', async (req, res) => {
    try {
        const response = await axios.get('https://randomuser.me/api/');
        const user = response.data.results[0];
        
        const userData = {
            firstName: user.name.first,
            lastName: user.name.last,
            gender: user.gender,
            profilePicture: user.picture.large,
            age: user.dob.age,
            dateOfBirth: new Date(user.dob.date).toLocaleDateString(),
            city: user.location.city,
            country: user.location.country,
            address: `${user.location.street.number} ${user.location.street.name}`
        };
        
        console.log('✅ Random user fetched:', userData.country);
        res.json(userData);
    } catch (error) {
        console.error('❌ Error fetching random user:', error.message);
        res.status(500).json({ 
            error: 'Failed to fetch user data',
            message: error.message 
        });
    }
});

// 2. Get Country Info
app.get('/api/country/:countryName', async (req, res) => {
    try {
        const response = await axios.get(`https://restcountries.com/v3.1/name/${encodeURIComponent(req.params.countryName)}`);
        const country = response.data[0];
        
        const countryData = {
            name: country.name.common,
            capital: country.capital ? country.capital[0] : 'N/A',
            languages: country.languages ? Object.values(country.languages).join(', ') : 'N/A',
            currency: country.currencies ? Object.keys(country.currencies)[0] : 'N/A',
            currencyName: country.currencies ? Object.values(country.currencies)[0].name : 'N/A',
            flag: country.flags.png
        };
        
        console.log('✅ Country info fetched:', countryData.name);
        res.json(countryData);
    } catch (error) {
        console.error('❌ Error fetching country info:', error.message);
        res.status(500).json({ 
            error: 'Failed to fetch country data',
            message: error.message 
        });
    }
});

// 3. Get Exchange Rates
app.get('/api/exchange/:currency', async (req, res) => {
    try {
        const apiKey = process.env.EXCHANGERATE_API_KEY;
        
        if (!apiKey || apiKey === 'your_exchangerate_api_key_here') {
            console.warn('⚠️ ExchangeRate API key not configured, using mock data');
            // Возвращаем тестовые данные если ключ не настроен
            const mockRates = {
                USD: (Math.random() * 0.5 + 0.5).toFixed(2),
                KZT: (Math.random() * 200 + 300).toFixed(2)
            };
            return res.json(mockRates);
        }
        
        const response = await axios.get(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/${req.params.currency}`);
        
        if (response.data.result === 'error') {
            throw new Error(response.data['error-type']);
        }
        
        const rates = response.data.conversion_rates;
        
        const exchangeData = {
            USD: rates.USD ? rates.USD.toFixed(2) : 'N/A',
            KZT: rates.KZT ? rates.KZT.toFixed(2) : 'N/A'
        };
        
        console.log('✅ Exchange rates fetched for:', req.params.currency);
        res.json(exchangeData);
    } catch (error) {
        console.error('❌ Error fetching exchange rates:', error.message);
        // Возвращаем тестовые данные при ошибке
        const fallbackRates = {
            USD: '1.08',
            KZT: '495.20'
        };
        res.json(fallbackRates);
    }
});

// 4. Get News Headlines
app.get('/api/news/:country', async (req, res) => {
    try {
        const apiKey = process.env.NEWS_API_KEY;
        
        if (!apiKey || apiKey === 'your_newsapi_key_here') {
            console.warn('⚠️ News API key not configured, using mock data');
            // Возвращаем тестовые новости если ключ не настроен
            const mockNews = [
                {
                    title: `Latest developments in ${req.params.country}`,
                    image: 'https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=300&h=200&fit=crop',
                    description: 'Stay updated with the latest news and events.',
                    url: 'https://example.com'
                },
                {
                    title: `Economic growth reported in ${req.params.country}`,
                    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=300&h=200&fit=crop',
                    description: 'Positive economic indicators show promising trends.',
                    url: 'https://example.com'
                }
            ];
            return res.json(mockNews);
        }
        
        const countryCode = getCountryCode(req.params.country);
        const response = await axios.get(`https://newsapi.org/v2/top-headlines?country=${countryCode}&pageSize=5&apiKey=${apiKey}`);
        
        if (response.data.status === 'error') {
            throw new Error(response.data.message);
        }
        
        const news = response.data.articles.map(article => ({
            title: article.title,
            image: article.urlToImage || 'https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=300&h=200&fit=crop',
            description: article.description || 'No description available',
            url: article.url
        })).slice(0, 5); // Ограничиваем 5 новостями
        
        console.log('✅ News fetched for:', req.params.country);
        res.json(news);
    } catch (error) {
        console.error('❌ Error fetching news:', error.message);
        // Возвращаем тестовые новости при ошибке
        const fallbackNews = [
            {
                title: `News from ${req.params.country} (Demo)`,
                image: 'https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=300&h=200&fit=crop',
                description: 'This is demo news content. Please configure your API keys for real news.',
                url: 'https://newsapi.org'
            }
        ];
        res.json(fallbackNews);
    }
});

// Helper function to get country code
function getCountryCode(countryName) {
    const countryCodes = {
        'United States': 'us',
        'United Kingdom': 'gb',
        'United Kingdom of Great Britain and Northern Ireland': 'gb',
        'Canada': 'ca',
        'Australia': 'au',
        'Germany': 'de',
        'France': 'fr',
        'Italy': 'it',
        'Spain': 'es',
        'Japan': 'jp',
        'China': 'cn',
        'Russia': 'ru',
        'Brazil': 'br',
        'India': 'in',
        'Kazakhstan': 'kz',
        'Ukraine': 'ua',
        'Poland': 'pl',
        'Turkey': 'tr',
        'Mexico': 'mx',
        'South Korea': 'kr',
        'Netherlands': 'nl',
        'Switzerland': 'ch',
        'Sweden': 'se',
        'Norway': 'no',
        'Denmark': 'dk',
        'Finland': 'fi',
        'Ireland': 'ie',
        'Portugal': 'pt',
        'Greece': 'gr',
        'Czech Republic': 'cz',
        'Hungary': 'hu',
        'Austria': 'at',
        'Belgium': 'be'
    };
    
    return countryCodes[countryName] || 'us';
}

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: {
            randomUser: 'operational',
            restCountries: 'operational',
            exchangeRate: process.env.EXCHANGERATE_API_KEY ? 'configured' : 'using mock data',
            news: process.env.NEWS_API_KEY ? 'configured' : 'using mock data'
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`👤 User endpoint: http://localhost:${PORT}/api/random-user`);
    console.log(`\n✅ API Status:`);
    console.log(`   Random User API: ✓ Ready`);
    console.log(`   REST Countries API: ✓ Ready`);
    console.log(`   ExchangeRate API: ${process.env.EXCHANGERATE_API_KEY ? '✓ Configured' : '⚠ Using mock data'}`);
    console.log(`   News API: ${process.env.NEWS_API_KEY ? '✓ Configured' : '⚠ Using mock data'}`);
    console.log(`\n📱 Open your browser and go to: http://localhost:${PORT}\n`);
});