(function(){
  const loadBtn = document.getElementById('loadBtn');
  const status = document.getElementById('status');
  const list = document.getElementById('list');

  function render(enquiries){
    if (!Array.isArray(enquiries) || enquiries.length === 0) {
      list.innerHTML = '<p>No enquiries found.</p>';
      return;
    }

    const rows = enquiries.map(q => `
      <tr>
        <td>
          <strong>${escapeHtml(q.fullName || '')}</strong><br/>
          <small>${escapeHtml(q.email || '')} • ${escapeHtml(q.phone || '')}</small>
        </td>
        <td>${escapeHtml(q.eventType || '')}</td>
        <td>${escapeHtml(q.eventDate || '')}</td>
        <td>${escapeHtml(q.eventLocation || '')}</td>
        <td>${escapeHtml(String(q.guestCount || ''))}</td>
        <td>${escapeHtml((q.services || []).join(', '))}</td>
        <td>${escapeHtml(q.message || '')}</td>
        <td>${new Date(q.createdAt || q.submissionDate || Date.now()).toLocaleString()}</td>
      </tr>
    `).join('\n');

    list.innerHTML = `
      <table>
        <thead>
          <tr><th>Contact</th><th>Type</th><th>Date</th><th>Location</th><th>Guests</th><th>Services</th><th>Message</th><th>Submitted</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function escapeHtml(str){
    return String(str)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  }

  loadBtn.addEventListener('click', async function(){
    const key = document.getElementById('adminKey').value.trim();
    const limit = Number(document.getElementById('limit').value) || 50;
    if (!key) { status.textContent = 'Enter admin key to proceed.'; return; }
    status.textContent = 'Loading...';
    list.innerHTML = '';
    try {
      const r = await fetch(`/api/admin/enquiries?limit=${encodeURIComponent(limit)}`, {
        headers: { 'X-ADMIN-KEY': key }
      });
      if (!r.ok) {
        const err = await r.json().catch(()=>({ error: r.statusText }));
        status.textContent = 'Error: ' + (err && err.error ? err.error : r.statusText);
        return;
      }
      const data = await r.json();
      status.textContent = '';
      render(data.enquiries || []);
    } catch (e) {
      status.textContent = 'Network error';
      console.error(e);
    }
  });
})();
