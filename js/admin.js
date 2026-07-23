// Load users from API
async function getUsers() {
  try {
    const response = await fetch('/api/users');
    return await response.json();
  } catch (error) {
    console.error("Error loading users:", error);
    return {};
  }
}

async function handleAdminLogin() {
  const adminIdInput = document.getElementById('adminId');
  const adminPassInput = document.getElementById('adminPass');

  if(!adminIdInput || !adminPassInput) return;

  const id = adminIdInput.value;
  const pass = adminPassInput.value;

  // Hardcoded super admin credentials
  if (id === 'superadmin' && pass === 'superadmin123') {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('dashboard').style.display = 'flex';
    await renderUsers();
  } else {
    alert('ADMIN ID ATAU PASSWORD SALAH!');
  }
}

async function renderUsers() {
  const users = await getUsers();
  const tbody = document.getElementById('usersList');
  if(!tbody) return;
  tbody.innerHTML = '';

  for (const [id, pass] of Object.entries(users)) {
    const tr = document.createElement('tr');
    tr.innerHTML = \`
      <td>\${id}</td>
      <td>\${pass}</td>
      <td>
        <button class="btn-danger" onclick="deleteUser('\${id}')">Hapus</button>
      </td>
    \`;
    tbody.appendChild(tr);
  }
}

async function addUser() {
  const idInput = document.getElementById('newUserId');
  const passInput = document.getElementById('newUserPass');
  if(!idInput || !passInput) return;

  const newId = idInput.value.trim();
  const newPass = passInput.value.trim();

  if (!newId || !newPass) {
    alert('ID dan Password tidak boleh kosong!');
    return;
  }

  try {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: newId, pass: newPass })
    });
    
    const data = await res.json();
    if (data.error) {
      alert(data.error);
      return;
    }

    // Reset form
    idInput.value = '';
    passInput.value = '';
    
    await renderUsers();
    alert('Akun berhasil ditambahkan!');
  } catch (error) {
    alert('Gagal menambahkan akun.');
  }
}

async function deleteUser(id) {
  if (confirm(\`Apakah Anda yakin ingin menghapus akun dengan ID: \${id}?\`)) {
    try {
      await fetch(\`/api/users/\${id}\`, { method: 'DELETE' });
      await renderUsers();
    } catch (error) {
      alert('Gagal menghapus akun.');
    }
  }
}
