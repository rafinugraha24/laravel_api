import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

function ProdukList() {
    const [produk, setProduk] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [kategoriFilter, setKategoriFilter] = useState('');
    const [selectedProduk, setSelectedProduk] = useState(null);
    const [editForm, setEditForm] = useState({});

    // State untuk Navbar
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    // Fetch User untuk Navbar
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get('/user');
                setUser(response.data);
            } catch (error) {
                toast.error('Sesi habis, silakan login lagi!');
                localStorage.removeItem('token');
                navigate('/login');
            }
        };
        fetchUser();
        fetchProduk();
    }, [navigate]);

    const fetchProduk = async () => {
        try {
            const response = await api.get('/produk');
            if (data.data) data = data.data;
            setProduk(Array.isArray(data) ? data : []);
        } catch (error) {
            toast.error('Gagal mengambil data produk');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/logout');
            localStorage.removeItem('token');
            toast.success('Berhasil logout');
            navigate('/login');
        } catch (error) {
            // tetap logout meski error
            localStorage.removeItem('token');
            navigate('/login');
        }
    };

    const openDetail = (produk) => {
        setSelectedProduk(produk);
        setEditForm({ ...produk });
    };

    const closeDetail = () => {
        setSelectedProduk(null);
        setEditForm({});
    };

    const handleEditChange = (e) => {
        setEditForm({
            ...editForm,
            [e.target.name]: e.target.value
        });
    };

    const updateProduk = async () => {
        try {
            const { kode_barang, gambar, ...dataToUpdate } = editForm;
            console.log("Data yang dikirim (tanpa kode_barang):", dataToUpdate);

            await api.put(`/produk/${editForm.id}`, dataToUpdate);
            
            toast.success('Produk berhasil diupdate!');
            closeDetail();
            fetchProduk();
        } catch (error) {
            console.error("Error:", error.response?.data);
            
            if (error.response?.status === 422) {
                const errors = error.response.data.errors || {};
                const firstError = Object.values(errors).flat()[0];
                toast.error(firstError || 'Gagal update produk');
            } else {
                toast.error('Gagal update produk');
            }
        }
    };

    const filteredProduk = produk.filter(produk => {
        const matchSearch = 
            produk.nama_barang?.toLowerCase().includes(search.toLowerCase()) ||
            produk.kode_barang?.toLowerCase().includes(search.toLowerCase());
        
        const matchKategori = !kategoriFilter || produk.kategori === kategoriFilter;
        
        return matchSearch && matchKategori;
    });

    if (loading) return <div className="min-h-screen flex items-center justify-center text-xl">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-100">
            {/* NAVBAR */}
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800">Laravel POS</h1>
                    
                    <div className="flex items-center gap-6">
                        <span className="text-gray-600">Halo, <span className="font-semibold">{user?.name}</span></span>
                        
                        <button
                            onClick={handleLogout}
                            className="px-5 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* CONTENT */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Header & Search */}
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">Daftar Produk</h2>
                    <p className="text-gray-600">({filteredProduk.length} produk ditampilkan)</p>
                </div>

                <div className="flex gap-3 w-full max-w-auto mb-6">
                    {/* Search */}
                    <input
                        type="text"
                        placeholder="Cari produk..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="flex-1 md:w-80 py-3 px-4 border border-gray-300 bg-white rounded-xl focus:ring-blue-500 focus:border-transparent"
                    />

                    {/* Kategori Filter */}
                    <select
                        value={kategoriFilter}
                        onChange={(e) => setKategoriFilter(e.target.value)}
                        className="px-4 py-3 border border-gray-300 bg-white rounded-xl focus:ring-blue-500"
                    >
                        <option value="">Semua Kategori</option>
                        <option value="Software">Software</option>
                        <option value="Hardware">Hardware</option>
                        <option value="Storage">Storage</option>
                        <option value="Aksesoris">Aksesoris</option>
                        <option value="Elektronik">Elektronik</option>
                    </select>
                </div>

                {/* Grid Produk */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProduk.map((produk) => (
                        <div
                            key={produk.id}
                            onClick={() => openDetail(produk)}
                            className="bg-white rounded-2xl overflow-hidden shadow hover:shadow-xl transition cursor-pointer"
                        >
                            <div className="h-48 bg-gray-200 relative">
                                <img
                                    src={produk.gambar}
                                    alt={produk.nama_barang}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            
                            <div className="p-5">
                                <div className="text-sm text-gray-500">{produk.kode_barang}</div>
                                <h3 className="font-semibold text-lg mt-1 line-clamp-2">{produk.nama_barang}</h3>
                                
                                <div className="mt-4 flex justify-between items-end">
                                    <div>
                                        <div className="text-xs text-gray-500">Stok</div>
                                        <div className="font-semibold">{produk.stok} {produk.quantity}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-gray-500">Harga</div>
                                        <div className="font-bold text-lg text-blue-600">
                                            Rp {parseInt(produk.harga).toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* MODAL DETAIL & EDIT */}
            {selectedProduk && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[95vh] overflow-auto">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold mb-6">Detail & Edit Produk</h2>

                            {/* Preview Gambar */}
                            <div className="flex justify-center mb-6">
                                <img
                                    src={selectedProduk.gambar}
                                    alt={selectedProduk.nama_barang}
                                    className="max-h-64 rounded-2xl shadow"
                                />
                            </div>

                            {/* Form Edit */}
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Kode Barang</label>
                                    <div className="block w-full border border-gray-300 bg-gray-100 rounded-xl px-4 py-3">
                                        {editForm.kode_barang}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Kode barang tidak dapat diubah</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Nama Barang</label>
                                    <input
                                        type="text"
                                        name="nama_barang"
                                        value={editForm.nama_barang || ''}
                                        onChange={handleEditChange}
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Harga</label>
                                    <input
                                        type="number"
                                        name="harga"
                                        value={editForm.harga || ''}
                                        onChange={handleEditChange}
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Stok</label>
                                    <input
                                        type="number"
                                        name="stok"
                                        value={editForm.stok || ''}
                                        onChange={handleEditChange}
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Kategori</label>
                                    <select
                                        name="kategori"
                                        value={editForm.kategori || ''}
                                        onChange={handleEditChange}
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-blue-500"
                                    >
                                        <option value="">Pilih Kategori</option>
                                        <option value="Software">Software</option>
                                        <option value="Hardware">Hardware</option>
                                        <option value="Storage">Storage</option>
                                        <option value="Aksesoris">Aksesoris</option>
                                        <option value="Elektronik">Elektronik</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Rating</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        name="rating"
                                        value={editForm.rating || ''}
                                        onChange={handleEditChange}
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button
                                    onClick={updateProduk}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-2xl font-medium transition"
                                >
                                    💾 Simpan Perubahan
                                </button>
                                <button
                                    onClick={closeDetail}
                                    className="flex-1 bg-gray-200 hover:bg-gray-300 py-3.5 rounded-2xl font-medium transition"
                                >
                                    Batal
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProdukList;