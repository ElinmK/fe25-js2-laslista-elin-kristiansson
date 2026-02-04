import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js';
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  updateDoc
} from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js';


const firebaseConfig = {
  apiKey: "AIzaSyCItpmIu4YcP2z8c6SKvzPnErb4TDn9BZU",
  authDomain: "booklist-47deb.firebaseapp.com",
  projectId: "booklist-47deb",
  storageBucket: "booklist-47deb.firebasestorage.app",
  messagingSenderId: "749139026854",
  appId: "1:749139026854:web:75df0e7ecdfdcc8ec52567",
  measurementId: "G-MYMVPXRDL6"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

class Book {
  constructor(id, title, author, favorite, createdAt) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.favorite = favorite;
    this.createdAt = createdAt;
  }
  display() {
    return `${this.title} – ${this.author}`;
  }
}


let books = [];
let currentFilter = 'all';
let currentSort = 'createdAsc';


const list = document.getElementById('list');
const form = document.getElementById('bookForm');
const filterSelect = document.getElementById('filter');
const sortSelect = document.getElementById('sort');


async function fetchBooks() {
  const snapshot = await getDocs(collection(db, 'books'));
  books = snapshot.docs.map(doc => new Book(
    doc.id,
    doc.data().title,
    doc.data().author,
    doc.data().favorite,
    doc.data().createdAt
  ));
  render();
}

async function addBook(title, author) {
  await addDoc(collection(db, 'books'), {
    title,
    author,
    favorite: false,
    createdAt: Date.now()
  });
  fetchBooks();
}

async function removeBook(id) {
  await deleteDoc(doc(db, 'books', id));
  fetchBooks();
}

async function toggleFavorite(book) {
  book.favorite = !book.favorite;
  await updateDoc(doc(db, 'books', book.id), { favorite: book.favorite });
  render();
}

// Filter & sortering
function applyFilter(list) {
  if (currentFilter === 'favorites') return list.filter(b => b.favorite);
  return list;
}

function applySort(list) {
  const sorted = [...list];
  switch (currentSort) {
    case 'titleAsc': return sorted.sort((a,b)=>a.title.localeCompare(b.title));
    case 'titleDesc': return sorted.sort((a,b)=>b.title.localeCompare(a.title));
    case 'authorAsc': return sorted.sort((a,b)=>a.author.localeCompare(b.author));
    case 'authorDesc': return sorted.sort((a,b)=>b.author.localeCompare(a.author));
    case 'createdDesc': return sorted.sort((a,b)=>b.createdAt-b.createdAt);
    default: return sorted.sort((a,b)=>a.createdAt-b.createdAt);
  }
}


function render() {
  list.innerHTML = '';
  const filtered = applyFilter(books);
  const sorted = applySort(filtered);

  sorted.forEach(book => {
    const li = document.createElement('li');


    const favBox = document.createElement('div');
    favBox.className = 'action-box star-box';
    if (book.favorite) favBox.classList.add('filled'); // gul stjärna om favorit
    favBox.textContent = book.favorite ? '★' : '☆';
    favBox.onclick = () => toggleFavorite(book);

// Titel + författare
    const span = document.createElement('span');
    span.textContent = book.display();

// Ta bort knapp
    const delBox = document.createElement('div');
    delBox.className = 'action-box trash-box'
    delBox.textContent = '🗑';
    delBox.onclick = () => removeBook(book.id);

    li.append(favBox, span, delBox);
    list.appendChild(li);
  });
}


form.addEventListener('submit', e => {
  e.preventDefault();
  addBook(form.title.value, form.author.value);
  form.reset();
});

filterSelect.addEventListener('change', e => {
  currentFilter = e.target.value;
  render();
});

sortSelect.addEventListener('change', e => {
  currentSort = e.target.value;
  render();
});

fetchBooks();
