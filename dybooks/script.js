// Store all books (in real website, this would be a database)
let books = [];
let currentUser = "Reader";

// Load saved books from localStorage when page opens
if (localStorage.getItem("dybooks")) {
    books = JSON.parse(localStorage.getItem("dybooks"));
} else {
    // Sample books to show demo
    books = [
        {
            id: "book1",
            name: "The Midnight Library",
            bio: "Between life and death lies a library full of endless possibilities.",
            author: "Matt Haig",
            poster: "https://via.placeholder.com/300x400/1a1a2e/c4a747?text=Midnight+Library",
            date: "2020-08-13",
            views: 1247,
            file: ""
        },
        {
            id: "book2",
            name: "Project Hail Mary",
            bio: "A lone astronaut must save humanity from extinction.",
            author: "Andy Weir",
            poster: "https://via.placeholder.com/300x400/1a1a2e/c4a747?text=Project+Hail+Mary",
            date: "2021-05-04",
            views: 892,
            file: ""
        }
    ];
    saveBooks();
}

function saveBooks() {
    localStorage.setItem("dybooks", JSON.stringify(books));
}

// Get DOM elements
const booksGrid = document.getElementById("booksGrid");
const searchInput = document.getElementById("searchInput");
const createBtn = document.getElementById("createBtn");
const profileBtn = document.getElementById("profileBtn");
const uploadModal = document.getElementById("uploadModal");
const profileModal = document.getElementById("profileModal");
const bookViewModal = document.getElementById("bookViewModal");
const uploadForm = document.getElementById("uploadForm");

// Close buttons for modals
document.querySelectorAll(".close").forEach(closeBtn => {
    closeBtn.onclick = function () {
        uploadModal.style.display = "none";
        profileModal.style.display = "none";
        bookViewModal.style.display = "none";
    }
});

// Open upload modal
createBtn.onclick = function () {
    uploadModal.style.display = "flex";
}

// Open profile modal
profileBtn.onclick = function () {
    const userBooks = books.filter(b => b.uploader === currentUser);
    const totalViews = userBooks.reduce((sum, b) => sum + b.views, 0);

    document.getElementById("profileInfo").innerHTML = `
        <h3>${currentUser}</h3>
        <div class="profile-stats">
            <div class="stat">
                <div class="stat-number">${userBooks.length}</div>
                <div class="stat-label">Books Uploaded</div>
            </div>
            <div class="stat">
                <div class="stat-number">${totalViews}</div>
                <div class="stat-label">Total Views</div>
            </div>
        </div>
        <p><strong>Member since:</strong> ${new Date().toLocaleDateString()}</p>
    `;
    profileModal.style.display = "flex";
}

// Handle book upload
uploadForm.onsubmit = function (e) {
    e.preventDefault();

    const bookName = document.getElementById("bookName").value;
    const bookBio = document.getElementById("bookBio").value;
    const authorName = document.getElementById("authorName").value;
    const posterFile = document.getElementById("bookPoster").files[0];

    if (!bookName || !authorName) {
        alert("Please fill book name and author name");
        return;
    }

    // Create poster URL from uploaded image
    let posterURL = "https://via.placeholder.com/300x400/1a1a2e/c4a747?text=No+Poster";
    if (posterFile) {
        posterURL = URL.createObjectURL(posterFile);
    }

    const newBook = {
        id: Date.now().toString(),
        name: bookName,
        bio: bookBio || "No description provided.",
        author: authorName,
        poster: posterURL,
        date: new Date().toISOString().split('T')[0],
        views: 0,
        uploader: currentUser,
        file: "" // In real app, you'd store the book file
    };

    books.unshift(newBook);
    saveBooks();
    renderBooks();

    uploadModal.style.display = "none";
    uploadForm.reset();
    alert("Book uploaded successfully!");
}

// Search functionality
searchInput.oninput = function () {
    const searchTerm = searchInput.value.toLowerCase();
    const filtered = books.filter(book =>
        book.name.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm)
    );
    renderBooks(filtered);
}

// Render books on page
function renderBooks(bookList = null) {
    const booksToShow = bookList || books;

    if (booksToShow.length === 0) {
        booksGrid.innerHTML = `<div class="empty-state">📖 No books found. Be the first to upload!</div>`;
        return;
    }

    booksGrid.innerHTML = booksToShow.map(book => `
        <div class="book-card" onclick="viewBook('${book.id}')">
            <img class="book-poster" src="${book.poster}" alt="${book.name}">
            <div class="book-info">
                <div class="book-title">${escapeHtml(book.name)}</div>
                <div class="book-author">by ${escapeHtml(book.author)}</div>
                <div class="book-date">📅 ${book.date}</div>
                <div class="book-views">👁️ ${book.views} views</div>
            </div>
        </div>
    `).join("");
}

// View book details
window.viewBook = function (bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    // Increment views
    book.views++;
    saveBooks();
    renderBooks();

    document.getElementById("bookViewContent").innerHTML = `
        <div class="book-view-layout">
            <img class="book-view-poster" src="${book.poster}" alt="${book.name}">
            <div class="book-view-details">
                <div class="book-view-title">${escapeHtml(book.name)}</div>
                <div class="book-view-author">✍️ ${escapeHtml(book.author)}</div>
                <div class="book-view-date">📅 Published: ${book.date}</div>
                <div class="book-view-views">👁️ ${book.views} views</div>
                <div class="book-view-bio">📖 "${escapeHtml(book.bio)}"</div>
                <button class="read-btn" onclick="readBook('${book.id}')">📖 Start Reading</button>
            </div>
        </div>
    `;
    bookViewModal.style.display = "flex";
}

// Read book (download or open)
window.readBook = function (bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    if (book.file) {
        window.open(book.file, "_blank");
    } else {
        alert(`Opening "${book.name}"\n\nIn a real server, the PDF/TXT file would open here.\n\nFor demo, you can upload actual files when creating a book.`);
    }
}

// Helper function to prevent XSS
function escapeHtml(str) {
    return str.replace(/[&<>]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Initial render
renderBooks();

// Close modal when clicking outside
window.onclick = function (event) {
    if (event.target === uploadModal) uploadModal.style.display = "none";
    if (event.target === profileModal) profileModal.style.display = "none";
    if (event.target === bookViewModal) bookViewModal.style.display = "none";
}