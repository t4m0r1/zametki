let noteCounter = 1;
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
    
    // Создаем новую заметку
    notesData[noteId] = {
        title: `Заметка ${noteCounter}`,
        text: '',
        date: getCurrentDate(),
        tag: 'Work'
    };
    
    newNote.innerHTML = `
        <div class="zadachi_item_top">
            <span>${notesData[noteId].title}</span>
            <span>${notesData[noteId].tag}</span>
        </div>
        <div class="zadachi_item_down"> 
            <span>${notesData[noteId].date}</span>
        </div>
    `;
    
    notesContainer.appendChild(newNote);
    noteCounter++;
    
    // Сохраняем в LocalStorage
    saveNotesToStorage();
}

function openNote(noteElement) {
    const noteId = noteElement.getAttribute('data-note-id');
    const note = notesData[noteId];
    
    currentEditingNote = noteElement;
    
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteText').value = note.text;
    
    document.getElementById('notesListContainer').style.display = 'none';
    document.getElementById('noteEditor').style.display = 'block';
}

function saveNote() {
    if (currentEditingNote) {
        const noteId = currentEditingNote.getAttribute('data-note-id');
        const note = notesData[noteId];
        
        note.title = document.getElementById('noteTitle').value;
        note.text = document.getElementById('noteText').value;
        note.date = getCurrentDate();
        
        // Обновляем отображение в списке
        currentEditingNote.querySelector('.zadachi_item_top span:first-child').textContent = note.title;
        currentEditingNote.querySelector('.zadachi_item_down span').textContent = note.date;
        
        // Сохраняем в LocalStorage
        saveNotesToStorage();
        
        closeNote();
    }
}

// Сохранение в LocalStorage
function saveNotesToStorage() {
    localStorage.setItem('myNotes', JSON.stringify(notesData));
    localStorage.setItem('noteCounter', noteCounter.toString());
}

// Загрузка из LocalStorage
function loadNotes() {
    const savedNotes = localStorage.getItem('myNotes');
    const savedCounter = localStorage.getItem('noteCounter');
    
    if (savedNotes) {
        notesData = JSON.parse(savedNotes);
        noteCounter = savedCounter ? parseInt(savedCounter) : 1;
        
        // Восстанавливаем заметки в интерфейсе
        renderSavedNotes();
    }
}

// Отображение сохраненных заметок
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
                <span>${note.title}</span>
                <span>${note.tag}</span>
            </div>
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

// кнопка удалить 

function deleteCurrentNote() {
    if (currentEditingNote && confirm('Удалить эту заметку?')) {
        const noteId = currentEditingNote.getAttribute('data-note-id');
        
        // Удаляем из данных
        delete notesData[noteId];
        
        // Удаляем из DOM
        currentEditingNote.remove();
        
        // Сохраняем и закрываем
        saveNotesToStorage();
        closeNote();
    }
}