const API_KEY = "5ef09fce2ebc479595d9f88686241451";
const url="https://newsapi.org/v2/everything?q=";


window.addEventListener("load", () => fetchNews("latest"));

function reload() {
    window.location.reload();

}

async function fetchNews(query) {
    try {
        const res = await fetch(`${url}${encodeURIComponent(query)}&apiKey=${API_KEY}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const articles = Array.isArray(data.articles) ? data.articles : [];
        bindData(articles);
    } catch (error) {
        console.error("Failed to fetch news:", error);
        bindData([]);
    }
}
function bindData(articles){
    const cardsContainer= document.getElementById('cards-container');
    const newsCardTemplate=document.getElementById('template-news-card');
    cardsContainer.innerHTML="";
    if (!articles.length) {
        const empty = document.createElement('p');
        empty.textContent = 'No results found.';
        cardsContainer.appendChild(empty);
        return;
    }
    articles.forEach((article) => {
        if (!article.urlToImage) return;
        const cardClone = newsCardTemplate.content.cloneNode(true);
        fillDataInCard(cardClone, article);
        cardsContainer.appendChild(cardClone);
    }); 
}

function fillDataInCard(cardClone, article) {
    const newsImg = cardClone.querySelector('#news-img');
    const newsTitle = cardClone.querySelector('#news-title');
    const newsSource = cardClone.querySelector('#news-source');
    const newsDesc = cardClone.querySelector('#news-desc');

    newsImg.src = article.urlToImage;
    newsTitle.textContent = article.title || 'Untitled';
    newsDesc.textContent = `${article.description || ''} Click to read more...`;

    const date = new Date(article.publishedAt);
    const formatted = isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: '2-digit'
    });

    const sourceName = article.source && article.source.name ? article.source.name : 'Unknown';
    newsSource.textContent = `Source: ${sourceName}${formatted ? ` on ${formatted}` : ''}`;

    cardClone.firstElementChild.addEventListener("click", () => {
        window.open(article.url, "_blank");
    });
}
 
let curSelectedNav = null;
function onNavItemClick(id){
    fetchNews(id);
    const navItem = document.getElementById(id);
    if (!navItem) return;
    curSelectedNav?.classList.remove('active');
    curSelectedNav = navItem;
    curSelectedNav.classList.add('active');
}
const searchButton = document.getElementById('search-button');
const searchText = document.getElementById('search-text');

if (searchButton && searchText) {
    searchButton.addEventListener("click", () => {
        const query = searchText.value.trim();
        if (!query) return;
        fetchNews(query);
        curSelectedNav?.classList.remove('active');
        curSelectedNav = null;
    });
    searchText.addEventListener("keydown", (e) => {
        if (e.key === 'Enter') {
            const query = searchText.value.trim();
            if (!query) return;
            fetchNews(query);
            curSelectedNav?.classList.remove('active');
            curSelectedNav = null;
        }
    });
}