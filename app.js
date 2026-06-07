const STORAGE_KEY = 'gradeTrackerCourses';
let courses = [];

const form = document.getElementById('courseForm');
const nameInput = document.getElementById('courseName');
const scoreInput = document.getElementById('courseScore');
const coursesBody = document.getElementById('coursesBody');
const emptyState = document.getElementById('emptyState');
const gradeAverage = document.getElementById('gradeAverage');
const courseCount = document.getElementById('courseCount');
const sidebar = document.getElementById('sidebar');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');
const overlay = document.getElementById('sidebarOverlay');

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(courses)); } catch (e) {}
}

function load() {
  try {
    const d = localStorage.getItem(STORAGE_KEY);
    courses = d ? JSON.parse(d) : [];
  } catch (e) { courses = []; }
}

function addCourse(name, score) {
  courses.push({
    id: Date.now().toString(36) + Math.random().toString(36).substring(2, 9),
    name: name.trim(),
    score
  });
  save();
  render();
}

function removeCourse(id) {
  courses = courses.filter(c => c.id !== id);
  save();
  render();
}

function getAverage() {
  if (!courses.length) return null;
  return courses.reduce((sum, c) => sum + c.score, 0) / courses.length;
}

function getScoreColor(score) {
  if (score >= 70) return 'text-green-600 bg-green-50';
  if (score >= 40) return 'text-amber-600 bg-amber-50';
  return 'text-red-600 bg-red-50';
}

function escapeHTML(str) {
  const el = document.createElement('div');
  el.textContent = str;
  return el.innerHTML;
}

function render() {
  const avg = getAverage();
  if (avg === null) {
    gradeAverage.textContent = '\u2014';
    gradeAverage.className = 'text-4xl md:text-5xl font-bold text-gray-800 mt-2';
  } else {
    gradeAverage.textContent = avg.toFixed(1);
    gradeAverage.className = 'text-4xl md:text-5xl font-bold mt-2 ' + (
      avg >= 70 ? 'text-green-600' : avg < 40 ? 'text-amber-600' : 'text-gray-800'
    );
  }

  courseCount.textContent = `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`;

  if (!courses.length) {
    coursesBody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  coursesBody.innerHTML = courses.map(c => `
    <tr class="border-b border-gray-50 hover:bg-gray-50 transition-colors">
      <td class="py-4 pr-4"><span class="text-sm font-medium text-gray-800">${escapeHTML(c.name)}</span></td>
      <td class="py-4 pr-4"><span class="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${getScoreColor(c.score)}">${c.score}</span></td>
      <td class="py-4"><button data-course-id="${c.id}" class="text-[#D92D20] hover:text-red-700 hover:bg-red-50 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200">Remove</button></td>
    </tr>
  `).join('');
}

function handleSubmit(e) {
  e.preventDefault();
  const name = nameInput.value.trim();
  const scoreVal = scoreInput.value;

  if (!name) { alert('Please enter a course name.'); nameInput.focus(); return; }
  if (scoreVal === '') { alert('Please enter a course score.'); scoreInput.focus(); return; }
  const score = Number(scoreVal);
  if (isNaN(score) || score < 0 || score > 100) { alert('Score must be between 0 and 100.'); scoreInput.focus(); return; }

  addCourse(name, score);
  nameInput.value = '';
  scoreInput.value = '';
  nameInput.focus();
}

function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeSidebarFn() {
  sidebar.classList.remove('open');
  overlay.classList.add('hidden');
  document.body.style.overflow = '';
}

function handleTableClick(e) {
  const btn = e.target.closest('[data-course-id]');
  if (!btn) return;
  if (confirm('Remove this course entry?')) {
    removeCourse(btn.dataset.courseId);
  }
}

function init() {
  load();
  render();
  form.addEventListener('submit', handleSubmit);
  coursesBody.addEventListener('click', handleTableClick);
  hamburgerBtn.addEventListener('click', openSidebar);
  closeSidebarBtn.addEventListener('click', closeSidebarFn);
  overlay.addEventListener('click', closeSidebarFn);
}

init();
