const API_KEY = 'DEMO_KEY'; // Using DEMO_KEY for simplicity. Limits: 30 req/hour, 50 req/day.
const API_URL = 'https://api.nasa.gov/planetary/apod';

// Elements
const dom = {
    image: document.getElementById('apod-image'),
    video: document.getElementById('apod-video'),
    title: document.getElementById('apod-title'),
    explanation: document.getElementById('apod-explanation'),
    date: document.getElementById('apod-date'),
    copyright: document.getElementById('apod-copyright'),
    content: document.getElementById('content-display'),
    loader: document.getElementById('loader'),
    warpBtn: document.getElementById('warp-btn'),
    todayBtn: document.getElementById('today-btn')
};

// Utils: Generate Random Date
function getRandomDate() {
    const start = new Date(1995, 5, 16); // APOD start date
    const end = new Date();
    const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    return randomDate.toISOString().split('T')[0];
}

// Utils: Format Date
function formatDate(dateStr) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
}

// Fetch Logic
async function fetchAPOD(date = '') {
    showLoader();
    try {
        const url = `${API_URL}?api_key=${API_KEY}${date ? `&date=${date}` : ''}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        updateUI(data);
    } catch (error) {
        console.error('Fetch Error:', error);
        dom.title.innerText = 'Houston, we have a problem.';
        dom.explanation.innerText = 'Could not fetch data from deep space. Please try again later. (API Limit might be reached for DEMO_KEY)';
        hideLoader();
    }
}

// UI Updates
function updateUI(data) {
    // Preload image if it's an image
    if (data.media_type === 'image') {
        const img = new Image();
        img.src = data.url;
        img.onload = () => {
             renderContent(data);
        };
    } else {
        // Just render if video
        renderContent(data);
    }
}

function renderContent(data) {
    dom.title.innerText = data.title;
    dom.explanation.innerText = data.explanation;
    dom.date.innerText = formatDate(data.date);
    dom.copyright.innerText = data.copyright ? `© ${data.copyright}` : 'Public Domain / NASA';

    if (data.media_type === 'video') {
        dom.image.style.display = 'none';
        dom.video.style.display = 'block';
        dom.video.src = data.url;
    } else {
        dom.video.style.display = 'none';
        dom.image.style.display = 'block';
        dom.image.src = data.url;
    }

    // Reveal
    hideLoader();
}

function showLoader() {
    dom.loader.style.display = 'flex';
    dom.content.classList.add('hidden');
    dom.content.style.position = 'absolute'; // Prevent layout jump
}

function hideLoader() {
    dom.loader.style.display = 'none';
    dom.content.style.position = 'static';
    dom.content.classList.remove('hidden');
}

// Event Listeners
dom.warpBtn.addEventListener('click', () => {
    const randomDate = getRandomDate();
    fetchAPOD(randomDate);
});

dom.todayBtn.addEventListener('click', () => {
    fetchAPOD(); // Defaults to today
});

// Init
fetchAPOD();
