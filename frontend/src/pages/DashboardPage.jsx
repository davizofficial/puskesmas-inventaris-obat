import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const INITIAL_FORM = {
  kodeObat: '',
  namaObat: '',
  kategori: 'Tablet',
  stok: '',
  satuan: 'Strip',
  kedaluwarsa: '',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [obatList, setObatList] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiDraftNotice, setAiDraftNotice] = useState('');
  const [aiDraftPreview, setAiDraftPreview] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchObat();
  }, [navigate]);

  const fetchObat = async () => {
    try {
      const res = await api.get('/obat');
      setObatList(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat data obat');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const payload = {
      ...form,
      stok: Number(form.stok),
    };

    try {
      if (editingId) {
        await api.put(`/obat/${editingId}`, payload);
      } else {
        await api.post('/obat', payload);
      }
      setForm(INITIAL_FORM);
      setEditingId(null);
      setAiDraftNotice('');
      setAiDraftPreview(null);
      await fetchObat();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal menyimpan data obat');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      kodeObat: item.kodeObat,
      namaObat: item.namaObat,
      kategori: item.kategori,
      stok: String(item.stok),
      satuan: item.satuan,
      kedaluwarsa: item.kedaluwarsa.slice(0, 10),
    });
    setError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setError('');
    setAiDraftNotice('');
  };

  const handleExtractAi = async (e) => {
    e.preventDefault();
    setAiError('');
    setAiDraftNotice('');
    setAiDraftPreview(null);
    setAiLoading(true);
    try {
      const res = await api.post('/ai/extract-obat', { text: aiText });
      const draft = res.data?.draft;
      if (draft) {
        setEditingId(null);
        setAiDraftPreview(draft);
        setForm({
          kodeObat: draft.kodeObat || '',
          namaObat: draft.namaObat || '',
          kategori: draft.kategori || 'Tablet',
          stok: String(draft.stok ?? 0),
          satuan: draft.satuan || 'Strip',
          kedaluwarsa: draft.kedaluwarsa || '',
        });
        setAiDraftNotice(
          draft.fallbackApplied
            ? 'Input atau respons AI tidak lolos validasi format dan tidak akan diteruskan ke database. Sistem menerapkan nilai fallback aman pada draf form.'
            : 'Draf AI berhasil diisikan ke form di bawah. Periksa kembali lalu klik Tambah Obat untuk menyimpan ke database.',
        );
      }
    } catch (err) {
      const msg = err.response?.data?.message;
      setAiError(Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal mengekstrak draf dengan AI');
    } finally {
      setAiLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await api.delete(`/obat/${id}`);
      await fetchObat();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus data obat');
    }
  };

  const filtered = obatList.filter(
    (item) =>
      item.kodeObat.toLowerCase().includes(search.toLowerCase()) ||
      item.namaObat.toLowerCase().includes(search.toLowerCase()),
  );

  const totalItem = obatList.length;
  const totalStok = obatList.reduce((acc, item) => acc + item.stok, 0);
  const stokKritis = obatList.filter((item) => item.stok <= 10).length;

  return (
    <div>
      <header className="topbar">
        <div className="topbar-brand">Inventaris Obat — Apotek Puskesmas</div>
        <div className="topbar-user">
          <span>{user.nama || user.email || 'Petugas'}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>

      <main className="container">
        <section className="metrics-grid">
          <div className="metric-card">
            <div className="metric-label">Total Item Obat</div>
            <div className="metric-value">{totalItem}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Total Akumulasi Stok</div>
            <div className="metric-value">{totalStok}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Stok Kritis (&le; 10)</div>
            <div className="metric-value">{stokKritis}</div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Ekstrak Draf Obat dengan AI (Human-in-the-Loop)</h2>
          </div>
          <div className="panel-body">
            {aiError && <div className="alert-error">{aiError}</div>}
            {aiDraftNotice && <div className="alert-warn">{aiDraftNotice}</div>}
            {aiDraftPreview && (
              <pre
                className="mono"
                style={{
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  padding: '12px',
                  fontSize: '12px',
                  marginBottom: '16px',
                  overflowX: 'auto',
                }}
              >
                {JSON.stringify(aiDraftPreview, null, 2)}
              </pre>
            )}
            <form onSubmit={handleExtractAi}>
              <div className="form-group">
                <label className="form-label" htmlFor="aiText">
                  Catatan Penerimaan / Teks Bebas
                </label>
                <textarea
                  id="aiText"
                  className="form-textarea"
                  placeholder="Contoh: Terima 50 strip Paracetamol 500mg kode OBT-007 kategori Tablet kedaluwarsa 2027-12-31"
                  value={aiText}
                  onChange={(e) => setAiText(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-secondary" disabled={aiLoading}>
                  {aiLoading ? 'Mengekstrak...' : 'Ekstrak ke Draf Form'}
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">{editingId ? 'Ubah Data Obat' : 'Tambah Data Obat'}</h2>
            {editingId && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleCancelEdit}>
                Batal Ubah
              </button>
            )}
          </div>
          <div className="panel-body">
            {error && <div className="alert-error">{error}</div>}
            <form onSubmit={handleSubmit} className="inline-form-grid">
              <div>
                <label className="form-label" htmlFor="kodeObat">
                  Kode Obat
                </label>
                <input
                  id="kodeObat"
                  type="text"
                  className="form-input mono"
                  value={form.kodeObat}
                  onChange={(e) => setForm({ ...form, kodeObat: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="form-label" htmlFor="namaObat">
                  Nama Obat
                </label>
                <input
                  id="namaObat"
                  type="text"
                  className="form-input"
                  value={form.namaObat}
                  onChange={(e) => setForm({ ...form, namaObat: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="form-label" htmlFor="kategori">
                  Kategori
                </label>
                <select
                  id="kategori"
                  className="form-select"
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                >
                  <option value="Tablet">Tablet</option>
                  <option value="Kapsul">Kapsul</option>
                  <option value="Sirup">Sirup</option>
                  <option value="Salep">Salep</option>
                  <option value="Alkes">Alkes</option>
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="stok">
                  Stok
                </label>
                <input
                  id="stok"
                  type="number"
                  min="0"
                  className="form-input mono"
                  value={form.stok}
                  onChange={(e) => setForm({ ...form, stok: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="form-label" htmlFor="satuan">
                  Satuan
                </label>
                <select
                  id="satuan"
                  className="form-select"
                  value={form.satuan}
                  onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                >
                  <option value="Strip">Strip</option>
                  <option value="Botol">Botol</option>
                  <option value="Box">Box</option>
                  <option value="Tube">Tube</option>
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="kedaluwarsa">
                  Kedaluwarsa
                </label>
                <input
                  id="kedaluwarsa"
                  type="date"
                  className="form-input mono"
                  value={form.kedaluwarsa}
                  onChange={(e) => setForm({ ...form, kedaluwarsa: e.target.value })}
                  required
                />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Obat'}
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Daftar Inventaris Obat</h2>
            <div style={{ width: '260px' }}>
              <label className="form-label" htmlFor="searchObat" style={{ display: 'none' }}>
                Cari Obat
              </label>
              <input
                id="searchObat"
                type="text"
                className="form-input"
                placeholder="Cari kode atau nama obat..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Obat</th>
                  <th>Kategori</th>
                  <th className="text-right">Stok</th>
                  <th>Satuan</th>
                  <th>Status</th>
                  <th>Kedaluwarsa</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      Tidak ada data obat.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id}>
                      <td className="mono">{item.kodeObat}</td>
                      <td>{item.namaObat}</td>
                      <td>{item.kategori}</td>
                      <td className="text-right mono">{item.stok}</td>
                      <td>{item.satuan}</td>
                      <td>
                        <span className={`badge ${item.stok <= 10 ? 'badge-warn' : 'badge-safe'}`}>
                          {item.stok <= 10 ? 'MENIPIS' : 'AMAN'}
                        </span>
                      </td>
                      <td className="mono">{item.kedaluwarsa.slice(0, 10)}</td>
                      <td className="text-right">
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(item)}
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(item.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
