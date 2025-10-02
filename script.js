let currentEditingNote = null;
let notesData = {};

// Загружаем заметки при запуске
loadNotes();

function createNewNote() {
    const notesContainer = document.getElementById('notesContainer');
    
    const noteId = 'note_' + Date.now();
    const newNote = document.createElement('div');
    newNote.className = 'zadachi_item';
    newNote.setAttribute('data-note-id', noteId);
    newNote.onclick = function() { openNote(this); };
    
    notesData[noteId] = {
        title: 'Новая заметка',
        text: '',
        date: getCurrentDate(),
        tag: 'Все'
    };
    
    newNote.innerHTML = `
        <div class="zadachi_item_top">
            <span class="note-title-text">${notesData[noteId].title}</span>
            <span class="note-tag">${notesData[noteId].tag}</span>
        </div>
        <div class="note-preview">${getTextPreview(notesData[noteId].text)}</div>
        <div class="zadachi_item_down"> 
            <span>${notesData[noteId].date}</span>
        </div>
    `;
    
    notesContainer.appendChild(newNote);
    saveNotesToStorage();
}

function openNote(noteElement) {
    const noteId = noteElement.getAttribute('data-note-id');
    const note = notesData[noteId];
    
    currentEditingNote = noteElement;
    
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteText').value = note.text;
    document.getElementById('noteTag').value = note.tag;
    
    document.getElementById('notesListContainer').style.display = 'none';
    document.getElementById('noteEditor').style.display = 'block';
}

function saveNote() {
    if (currentEditingNote) {
        const noteId = currentEditingNote.getAttribute('data-note-id');
        const note = notesData[noteId];
        
        note.title = document.getElementById('noteTitle').value;
        note.text = document.getElementById('noteText').value;
        note.tag = document.getElementById('noteTag').value;
        note.date = getCurrentDate();
        
        currentEditingNote.querySelector('.note-title-text').textContent = note.title;
        currentEditingNote.querySelector('.note-tag').textContent = note.tag;
        currentEditingNote.querySelector('.note-preview').textContent = getTextPreview(note.text);
        currentEditingNote.querySelector('.zadachi_item_down span').textContent = note.date;
        
        saveNotesToStorage();
        closeNote();
    }
}

function saveNotesToStorage() {
    localStorage.setItem('myNotes', JSON.stringify(notesData));
}

// ЗДЕСЬ БЫЛА ВТОРАЯ ФУНКЦИЯ loadNotes - УДАЛИ ЕЁ!
function loadNotes() {
    const savedNotes = localStorage.getItem('myNotes');
    
    if (savedNotes) {
        notesData = JSON.parse(savedNotes);
        renderSavedNotes();
    }
    
    filterNotes('Все');
}

function renderSavedNotes() {
    const notesContainer = document.getElementById('notesContainer');
    notesContainer.innerHTML = '';
    
    for (const noteId in notesData) {
        const note = notesData[noteId];
        const noteElement = document.createElement('div');
        noteElement.className = 'zadachi_item';
        noteElement.setAttribute('data-note-id', noteId);
        noteElement.onclick = function() { openNote(this); };
        
        noteElement.innerHTML = `
            <div class="zadachi_item_top">
                <span class="note-title-text">${note.title}</span>
                <span class="note-tag">${note.tag}</span>
            </div>
            <div class="note-preview">${getTextPreview(note.text)}</div>
            <div class="zadachi_item_down"> 
                <span>${note.date}</span>
            </div>
        `;
        
        notesContainer.appendChild(noteElement);
    }
}

function closeNote() {
    document.getElementById('noteEditor').style.display = 'none';
    document.getElementById('notesListContainer').style.display = 'block';
    currentEditingNote = null;
}

function getCurrentDate() {
    const now = new Date();
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return now.toLocaleDateString('ru-RU', options);
}

function deleteCurrentNote() {
    if (currentEditingNote && confirm('Удалить эту заметку?')) {
        const noteId = currentEditingNote.getAttribute('data-note-id');
        
        delete notesData[noteId];
        currentEditingNote.remove();
        saveNotesToStorage();
        closeNote();
    }
}

function filterNotes(selectedTag) {
    const allNotes = document.querySelectorAll('.zadachi_item');
    
    allNotes.forEach(note => {
        const noteTagElement = note.querySelector('.note-tag');
        const noteTag = noteTagElement ? noteTagElement.textContent : 'Все';
        
        if (selectedTag === 'Все' || noteTag === selectedTag) {
            note.style.display = 'flex';
        } else {
            note.style.display = 'none';
        }
    });
    
    document.querySelectorAll('.tegs_li').forEach(li => {
        li.classList.remove('active');
        if (li.textContent === selectedTag) {
            li.classList.add('active');
        }
    });
}

function getTextPreview(text) {
    if (!text || text.trim() === '') {
        return 'Текст заметки пока пуст...';
    }
    
    const maxLength = 120;
    const cleanText = text.replace(/\s+/g, ' ').trim();
    
    if (cleanText.length <= maxLength) {
        return cleanText;
    }
    
    return cleanText.substr(0, maxLength) + '...';
}

// ПОИСК - ДОЛЖЕН РАБОТАТЬ ПО КНОПКЕ
function searchNotes() {
    const searchText = document.getElementById('searchInput').value.toLowerCase().trim();
    const allNotes = document.querySelectorAll('.zadachi_item');
    
    if (searchText === '') {
        // Если поиск пустой, показываем все заметки
        allNotes.forEach(note => {
            note.style.display = 'flex';
        });
        return;
    }
    
    allNotes.forEach(note => {
        const noteId = note.getAttribute('data-note-id');
        const noteData = notesData[noteId];
        
        const found = noteData.title.toLowerCase().includes(searchText) || 
                     noteData.text.toLowerCase().includes(searchText) ||
                     noteData.tag.toLowerCase().includes(searchText);
        
        note.style.display = found ? 'flex' : 'none';
    });
}