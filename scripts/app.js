
// Content State
let allContent = {
    movies: [],
    tvShows: [],
    all: []
};

// Fetch Content from API
// Fetch Content from API
async function fetchContent() {
    try {
        const res = await fetch('http://localhost:3000/api/movies');
        const movies = await res.json();

        // Categorize Logic
        // 1. Vijay Movies (Explicit list or partial match)
        const vijayTitles = [
            "Leo", "Jana Nayagan", "Theri", "Bigil", "Kaththi", "Master", "Pokkiri", "Sachein", "Vaseegara", "GOAT"
        ];

        const vijayMovies = movies.filter(m => {
            return vijayTitles.some(t => m.title.toLowerCase().includes(t.toLowerCase()));
        });

        // 2. Hollywood Movies (English/International titles)
        const hollywoodTitles = [
            "Stranger Things", "Avangers", "Avengers", "Justice League", "Final Destination",
            "Conjuring", "Godzilla", "Jurassic", "JSW", "2012", "Avatar"
        ];
        const hollywoodMovies = movies.filter(m => {
            return hollywoodTitles.some(t => m.title.toLowerCase().includes(t.toLowerCase()));
        });

        // 3. Trending (Category check)
        const trendingMovies = movies.filter(m => m.category === 'trending');

        // 4. Others (Everything else)
        const usedIds = new Set([
            ...vijayMovies.map(m => m._id),
            ...hollywoodMovies.map(m => m._id)
        ]);

        const otherMovies = movies.filter(m => !usedIds.has(m._id));

        // Structure for UI
        allContent.movies = [
            { title: "Vijay Movies", items: formatItems(vijayMovies), isLarge: true },
            { title: "Hollywood Hits", items: formatItems(hollywoodMovies) },
            { title: "More Movies & Shows", items: formatItems(otherMovies) }
        ];

        allContent.tvShows = [
            { title: "TV Shows", items: formatItems(movies.filter(m => m.category === 'tv-show')) }
        ];

        allContent.trending = [
            { title: "New & Popular", items: formatItems(trendingMovies) }
        ];

        // Ensure "all" reflects the user request for the Home Page layout
        allContent.all = [
            { title: "Thalapathy Vijay Specials", items: formatItems(vijayMovies), isLarge: true },
            { title: "Hollywood Blockbusters", items: formatItems(hollywoodMovies) },
            { title: "Trending & New Releases", items: formatItems(trendingMovies) }
        ];

        // Update rows and refresh view
        loadRows(allContent.all);

        // Update Hero Section Link (Dynamic ID)
        const heroMovie = movies.find(m => m.title.toLowerCase().includes('leo')) || movies[0];
        if (heroMovie) {
            const heroPlayBtn = document.querySelector('.hero .btn-white');
            if (heroPlayBtn) {
                // Construct URL with ID
                let targetUrl = 'watch.html';
                targetUrl += `?video=${encodeURIComponent(heroMovie.videoUrl)}`;
                targetUrl += `&id=${heroMovie._id}`;
                targetUrl += `&title=${encodeURIComponent(heroMovie.title)}`;
                targetUrl += `&image=${encodeURIComponent(heroMovie.posterUrl)}`;
                targetUrl += `&type=${heroMovie.category === 'tv-show' ? 'tvshow' : 'movie'}`;
                targetUrl += `&premium=${heroMovie.isPremium}`;

                heroPlayBtn.href = targetUrl;
            }

            // MORE INFO Button Logic
            const moreInfoBtn = document.getElementById('hero-more-info');
            if (moreInfoBtn) {
                moreInfoBtn.onclick = () => {
                    document.getElementById('info-title').innerText = heroMovie.title;
                    document.getElementById('info-desc').innerText = heroMovie.description;
                    document.getElementById('info-cast').innerText = heroMovie.cast || 'Unavailable';

                    // Update Play Button in Modal
                    const infoPlayBtn = document.getElementById('info-play-btn');
                    infoPlayBtn.onclick = () => {
                        let targetUrl = 'watch.html';
                        targetUrl += `?video=${encodeURIComponent(heroMovie.videoUrl)}`;
                        targetUrl += `&id=${heroMovie._id}`;
                        targetUrl += `&title=${encodeURIComponent(heroMovie.title)}`;
                        targetUrl += `&image=${encodeURIComponent(heroMovie.posterUrl)}`;
                        targetUrl += `&type=${heroMovie.category === 'tv-show' ? 'tvshow' : 'movie'}`;
                        targetUrl += `&premium=${heroMovie.isPremium}`;
                        window.location.href = targetUrl;
                    };

                    // Show Modal
                    document.getElementById('more-info-modal').classList.add('show');
                };
            }
        }

    } catch (err) {
        console.error('Failed to fetch movies:', err);
    }
}

// Helper to format DB items to UI items
function formatItems(dbItems) {
    return dbItems.map(item => ({
        id: item._id, // Add ID
        title: item.title,
        image: item.posterUrl,
        video: item.videoUrl,
        type: item.category === 'tv-show' ? 'tvshow' : 'movie',
        isPremium: item.isPremium
    }));
}

// Combine all content for home page
// Initial empty state, will be populated by API
allContent.all = [];

function loadRows(data) {
    // Default to all content if no data provided
    if (data === undefined) data = allContent.all;

    const container = document.getElementById('rows-container');
    container.innerHTML = ''; // Clear existing content

    data.forEach(row => {
        // Skip empty rows
        if (!row.items || row.items.length === 0) return;

        const rowDiv = document.createElement('div');
        rowDiv.className = 'row-container';

        const title = document.createElement('h2');
        title.className = 'row-title';
        title.innerText = row.title;
        rowDiv.appendChild(title);

        const postersDiv = document.createElement('div');
        postersDiv.className = `row-posters ${row.isLarge ? 'row-posters-large' : ''}`;

        row.items.forEach(item => {
            const wrapper = document.createElement('div');
            wrapper.style.position = 'relative';
            wrapper.style.display = 'inline-block';
            wrapper.className = 'poster-wrapper';

            const img = document.createElement('img');
            img.className = 'poster';
            img.src = item.image;
            img.alt = item.title;
            img.title = item.title;

            // Add Premium Badge if needed
            if (item.isPremium) {
                const badge = document.createElement('div');
                badge.innerText = 'PREMIUM CONTENT';
                badge.style.position = 'absolute';
                badge.style.top = '10px';
                badge.style.right = '10px';
                badge.style.background = 'rgba(229, 9, 20, 0.9)';
                badge.style.color = 'white';
                badge.style.padding = '4px 8px';
                badge.style.fontSize = '11px';
                badge.style.fontWeight = 'bold';
                badge.style.borderRadius = '4px';
                badge.style.zIndex = '10';
                badge.style.pointerEvents = 'none'; // Click through to image
                badge.style.boxShadow = '0 2px 4px rgba(0,0,0,0.5)';
                wrapper.appendChild(badge);
            }

            img.onclick = () => {
                const userData = JSON.parse(localStorage.getItem('ott_user_data') || '{}');

                if (item.isPremium && !userData.isAdmin) {
                    if (userData.subscriptionStatus !== 'active') {
                        // Show Custom Modal
                        const modal = document.getElementById('premium-modal');
                        if (modal) {
                            modal.classList.add('show');
                        } else {
                            // Fallback if modal is missing for some reason
                            if (confirm('This is a Premium movie. Would you like to subscribe to watch?')) {
                                window.location.href = 'subscription.html';
                            }
                        }
                        return;
                    }
                }

                let targetUrl = 'watch.html';
                if (item.video) {
                    targetUrl += `?video=${encodeURIComponent(item.video)}`;
                    targetUrl += `&id=${item.id}`; // Pass ID
                    targetUrl += `&title=${encodeURIComponent(item.title)}`;
                    targetUrl += `&image=${encodeURIComponent(item.image)}`;
                    targetUrl += `&type=${encodeURIComponent(item.type)}`;
                    targetUrl += `&premium=${item.isPremium}`;
                }
                window.location.href = targetUrl;
            };
            wrapper.appendChild(img);
            postersDiv.appendChild(wrapper);
        });

        rowDiv.appendChild(postersDiv);

        // Add Scroll Arrows
        const leftArrow = document.createElement('div');
        leftArrow.className = 'scroll-arrow scroll-arrow-left';
        leftArrow.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="white"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>';
        leftArrow.onclick = () => {
            postersDiv.scrollBy({ left: -300, behavior: 'smooth' });
        };
        rowDiv.appendChild(leftArrow);

        const rightArrow = document.createElement('div');
        rightArrow.className = 'scroll-arrow scroll-arrow-right';
        rightArrow.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="white"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>';
        rightArrow.onclick = () => {
            postersDiv.scrollBy({ left: 300, behavior: 'smooth' });
        };
        rowDiv.appendChild(rightArrow);

        container.appendChild(rowDiv);
    });
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        nav.style.backgroundColor = '#141414';
    } else {
        nav.style.backgroundColor = 'transparent';
    }
});

// Search Functionality
function initSearch() {
    const searchIcon = document.getElementById('search-icon');
    const searchInput = document.getElementById('search-input');

    searchIcon.addEventListener('click', () => {
        if (searchInput.style.display === 'none') {
            searchInput.style.display = 'block';
            searchInput.focus();
        } else {
            // Perform search or hide
            if (searchInput.value.trim() === '') {
                searchInput.style.display = 'none';
            }
        }
    });

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();

        if (query === '') {
            loadRows(allContent.all); // Restore original
            // Restore hero
            const hero = document.querySelector('.hero');
            if (hero) hero.classList.remove('hidden');
        } else {
            // Hide hero during search
            const hero = document.querySelector('.hero');
            if (hero) hero.classList.add('hidden');

            // Filter
            const results = [];
            // Use allContent.all instead of stale rows
            allContent.all.forEach(category => {
                const matchingItems = category.items.filter(item =>
                    item.title.toLowerCase().includes(query)
                );
                if (matchingItems.length > 0) {
                    results.push({
                        title: category.title,
                        isLarge: category.isLarge,
                        items: matchingItems
                    });
                }
            });

            loadRows(results);

            if (results.length === 0) {
                document.getElementById('rows-container').innerHTML = '<h2 style="color:white; padding: 20px;">No results found.</h2>';
            }
        }
    });
}

// Navigation functionality
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const linkText = link.textContent.trim();

            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            link.classList.add('active');

            // Clear search
            const searchInput = document.getElementById('search-input');
            if (searchInput) {
                searchInput.value = '';
                searchInput.style.display = 'none';
            }

            // Show/hide hero based on page
            const hero = document.querySelector('.hero');

            switch (linkText) {
                case 'Home':
                    if (hero) hero.classList.remove('hidden');
                    loadRows(allContent.all);
                    break;
                case 'TV Shows':
                    if (hero) hero.classList.add('hidden');
                    loadRows(allContent.tvShows);
                    break;
                case 'Movies':
                    if (hero) hero.classList.add('hidden');
                    loadRows(allContent.movies);
                    break;
                case 'New & Popular':
                    if (hero) hero.classList.add('hidden');
                    // Use dynamic trending content
                    loadRows(allContent.trending);
                    break;
                case 'My List':
                    if (hero) hero.classList.add('hidden');
                    // You can implement a saved list feature later
                    const myList = localStorage.getItem('ott_mylist');
                    if (myList) {
                        const savedItems = JSON.parse(myList);
                        loadRows([{
                            title: "My List",
                            items: savedItems
                        }]);
                    } else {
                        document.getElementById('rows-container').innerHTML =
                            '<h2 style="color:white; padding: 20px; text-align: center;">Your list is empty. Add titles to see them here.</h2>';
                    }
                    break;
            }
        });
    });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    fetchContent(); // Changed from loadRows() to fetch data first
    initSearch();
    initNavigation();

    // Set Home as active by default
    const homeLink = document.querySelector('.nav-links a[href="#"]');
    if (homeLink) homeLink.classList.add('active');
});
