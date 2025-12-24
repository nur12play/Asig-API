document.addEventListener('DOMContentLoaded', function() {
    const getUserBtn = document.getElementById('getUserBtn');
    const loading = document.getElementById('loading');
    const userProfile = document.getElementById('userProfile');
    const countryInfo = document.getElementById('countryInfo');
    const exchangeRates = document.getElementById('exchangeRates');
    const newsArticles = document.getElementById('newsArticles');

    getUserBtn.addEventListener('click', fetchAllData);

    async function fetchAllData() {
        showLoading(true);
        
        try {
            // 1. Fetch random user
            const userResponse = await fetch('/api/random-user');
            const userData = await userResponse.json();
            
            if (userResponse.ok) {
                displayUserProfile(userData);
                
                // 2. Fetch country info based on user's country
                const countryResponse = await fetch(`/api/country/${encodeURIComponent(userData.country)}`);
                const countryData = await countryResponse.json();
                
                if (countryResponse.ok) {
                    displayCountryInfo(countryData);
                    
                    // 3. Fetch exchange rates
                    if (countryData.currency && countryData.currency !== 'N/A') {
                        const exchangeResponse = await fetch(`/api/exchange/${countryData.currency}`);
                        const exchangeData = await exchangeResponse.json();
                        
                        if (exchangeResponse.ok) {
                            displayExchangeRates(countryData.currency, exchangeData);
                        }
                    }
                    
                    // 4. Fetch news
                    const newsResponse = await fetch(`/api/news/${encodeURIComponent(userData.country)}`);
                    const newsData = await newsResponse.json();
                    
                    if (newsResponse.ok) {
                        displayNews(newsData);
                    }
                }
            } else {
                alert('Error loading user data. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred while fetching data. Please check the console.');
        } finally {
            showLoading(false);
        }
    }

    function showLoading(show) {
        loading.style.display = show ? 'flex' : 'none';
        getUserBtn.disabled = show;
    }

    function displayUserProfile(user) {
        userProfile.innerHTML = `
            <div class="profile-header">
                <img src="${user.profilePicture}" alt="Profile" class="profile-img">
                <h3>${user.firstName} ${user.lastName}</h3>
                <p class="user-gender">${user.gender.charAt(0).toUpperCase() + user.gender.slice(1)}</p>
            </div>
            <div class="user-info">
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-birthday-cake"></i> Age:</span>
                    <span class="info-value">${user.age} years</span>
                </div>
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-calendar-alt"></i> Date of Birth:</span>
                    <span class="info-value">${user.dateOfBirth}</span>
                </div>
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-city"></i> City:</span>
                    <span class="info-value">${user.city}</span>
                </div>
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-flag"></i> Country:</span>
                    <span class="info-value">${user.country}</span>
                </div>
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-home"></i> Address:</span>
                    <span class="info-value">${user.address}</span>
                </div>
            </div>
        `;
    }

    function displayCountryInfo(country) {
        countryInfo.innerHTML = `
            <div class="country-header">
                <img src="${country.flag}" alt="${country.name} Flag" class="country-flag">
                <h3>${country.name}</h3>
            </div>
            <div class="user-info">
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-landmark"></i> Capital:</span>
                    <span class="info-value">${country.capital}</span>
                </div>
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-language"></i> Languages:</span>
                    <span class="info-value">${country.languages}</span>
                </div>
                <div class="info-row">
                    <span class="info-label"><i class="fas fa-money-bill"></i> Currency:</span>
                    <span class="info-value">${country.currency} (${country.currencyName})</span>
                </div>
            </div>
        `;
    }

    function displayExchangeRates(currency, rates) {
        exchangeRates.innerHTML = `
            <div class="exchange-rates">
                <h3>1 ${currency} equals:</h3>
                <div class="rate">
                    <span><i class="fas fa-dollar-sign"></i> US Dollar (USD):</span>
                    <span class="rate-value">${rates.USD}</span>
                </div>
                <div class="rate">
                    <span><i class="fas fa-tenge"></i> Kazakhstani Tenge (KZT):</span>
                    <span class="rate-value">${rates.KZT}</span>
                </div>
                <p class="rate-note"><i class="fas fa-info-circle"></i> Exchange rates are updated daily</p>
            </div>
        `;
    }

    function displayNews(news) {
        if (!news || news.length === 0) {
            newsArticles.innerHTML = '<p>No news available for this country.</p>';
            return;
        }

        let newsHTML = '';
        news.forEach(article => {
            newsHTML += `
                <div class="news-article">
                    <h4 class="news-title">${article.title}</h4>
                    <img src="${article.image}" alt="News Image" class="news-image">
                    <p class="news-description">${article.description}</p>
                    <a href="${article.url}" target="_blank" class="news-link">
                        <i class="fas fa-external-link-alt"></i> Read full article
                    </a>
                </div>
            `;
        });
        
        newsArticles.innerHTML = newsHTML;
    }
});