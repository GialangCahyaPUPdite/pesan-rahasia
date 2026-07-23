const checkbox = document.getElementById('agree');
const btn = document.getElementById('btnNext');

if(checkbox && btn) {
    checkbox.addEventListener('change', () => {
        btn.disabled = !checkbox.checked;
        btn.classList.toggle('active', checkbox.checked);
    });

    btn.addEventListener('click', () => {
        window.location.href = 'chat.html';
    });
}
