const savedTheme = localStorage.getItem('ubl0kr-theme');
const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
document.documentElement.dataset.theme = savedTheme || preferredTheme;

const themeToggle = document.getElementById('theme-toggle');
function updateThemeToggle() {
  const darkMode = document.documentElement.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-label', darkMode ? 'Switch to light mode' : 'Switch to dark mode');
  themeToggle.querySelector('[aria-hidden="true"]').textContent = darkMode ? '☀' : '☾';
}

updateThemeToggle();
themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem('ubl0kr-theme', nextTheme);
  updateThemeToggle();
});