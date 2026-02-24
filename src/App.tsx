import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  LayoutGrid, 
  School, 
  Settings as SettingsIcon,
  Plus,
  Edit2,
  Trash2,
  Download,
  Upload,
  Search,
  ChevronRight,
  ChevronLeft,
  Filter,
  Save,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { format, differenceInYears } from 'date-fns';
import { Student, SchoolInfo, Rombel } from './types';
import { cn } from './lib/utils';

// --- Components ---

const TabButton = ({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: any; label: string }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all relative",
      active 
        ? "text-blue-600 bg-white shadow-sm rounded-t-lg" 
        : "text-gray-500 hover:text-gray-700 hover:bg-gray-100/50"
    )}
  >
    <Icon size={18} />
    {label}
    {active && (
      <motion.div
        layoutId="activeTab"
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
      />
    )}
  </button>
);

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between p-6 border-bottom border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="p-6 overflow-y-auto">
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'entri' | 'kelompok' | 'sekolah' | 'pengaturan'>('entri');
  const [students, setStudents] = useState<Student[]>([]);
  const [rombels, setRombels] = useState<Rombel[]>([]);
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>({
    name: '',
    principal_name: '',
    principal_id: '',
    is_plt: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, schoolRes, rombelsRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/school'),
        fetch('/api/rombels')
      ]);
      const studentsData = await studentsRes.json();
      const schoolData = await schoolRes.json();
      const rombelsData = await rombelsRes.json();
      setStudents(studentsData);
      setSchoolInfo(schoolData);
      setRombels(rombelsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium">Memuat Data OLDA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
                O
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">OLDA</h1>
                <p className="text-xs text-gray-500 font-medium">Olah Data Siswa</p>
              </div>
            </div>
            
            <nav className="flex items-center gap-1 h-16">
              <TabButton 
                active={activeTab === 'entri'} 
                onClick={() => setActiveTab('entri')} 
                icon={Users} 
                label="ENTRI DASIS" 
              />
              <TabButton 
                active={activeTab === 'kelompok'} 
                onClick={() => setActiveTab('kelompok')} 
                icon={LayoutGrid} 
                label="KELOMPOK DASIS" 
              />
              <TabButton 
                active={activeTab === 'sekolah'} 
                onClick={() => setActiveTab('sekolah')} 
                icon={School} 
                label="DATA SEKOLAH" 
              />
              <TabButton 
                active={activeTab === 'pengaturan'} 
                onClick={() => setActiveTab('pengaturan')} 
                icon={SettingsIcon} 
                label="PENGATURAN" 
              />
            </nav>

            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">{schoolInfo.name}</p>
              <p className="text-xs text-gray-500">
                {schoolInfo.is_plt && <span className="text-blue-600 font-bold mr-1">Plt.</span>}
                {schoolInfo.principal_name}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'entri' && (
            <motion.div key="entri" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EntriDasis students={students} rombels={rombels} onUpdate={fetchData} />
            </motion.div>
          )}
          {activeTab === 'kelompok' && (
            <motion.div key="kelompok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <KelompokDasis students={students} rombels={rombels} onUpdate={fetchData} />
            </motion.div>
          )}
          {activeTab === 'sekolah' && (
            <motion.div key="sekolah" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DataSekolah schoolInfo={schoolInfo} onUpdate={fetchData} />
            </motion.div>
          )}
          {activeTab === 'pengaturan' && (
            <motion.div key="pengaturan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Settings />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 px-6">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center text-xs text-gray-500 font-medium">
          <p>© 2024 OLDA - Sistem Pengolahan Data Siswa</p>
          <div className="flex gap-4">
            <span>Versi 2.1.0</span>
            <span>Database: SQLite</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- Sub-Components ---

function EntriDasis({ students, rombels, onUpdate }: { students: Student[]; rombels: Rombel[]; onUpdate: () => void | Promise<void> }) {
  const [filter, setFilter] = useState('');
  const [filterType, setFilterType] = useState<'name' | 'rombel'>('name');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const filteredStudents = students.filter(s => {
    const val = filter.toLowerCase();
    if (filterType === 'name') return s.name.toLowerCase().includes(val);
    if (filterType === 'rombel') return s.rombel.toLowerCase().includes(val);
    return true;
  });

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(students);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "Data_Siswa_OLDA.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws) as any[];
      
      // Map Excel columns to Student interface if needed
      // For now, assume headers match
      try {
        await fetch('/api/students/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        onUpdate();
      } catch (err) {
        console.error('Import failed:', err);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus data siswa ini?')) return;
    await fetch(`/api/students/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  const handleClear = async () => {
    if (!confirm('KOSONGKAN SEMUA DATA SISWA? Tindakan ini tidak dapat dibatalkan.')) return;
    await fetch('/api/students', { method: 'DELETE' });
    onUpdate();
  };

  const handleDownloadTemplate = () => {
    const template = [{
      name: 'Nama Lengkap',
      nipd: '12345',
      gender: 'L',
      nisn: '0012345678',
      pob: 'Jakarta',
      dob: '2010-01-01',
      nik: '3201234567890001',
      religion: 'Islam',
      address: 'Jl. Contoh No. 123',
      rombel: '7A',
      rt: '001',
      rw: '002',
      dusun: 'Dusun I',
      desa: 'Desa Contoh',
      kecamatan: 'Kecamatan Contoh',
      prev_school: 'SD Contoh',
      father_job: 'Wiraswasta',
      mother_job: 'Ibu Rumah Tangga'
    }];
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Template_Import_OLDA.xlsx");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { setEditingStudent(null); setIsModalOpen(true); }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            <Plus size={18} /> Tambah
          </button>
          <div className="flex items-center gap-1">
            <label className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl font-semibold hover:bg-gray-50 transition-colors cursor-pointer">
              <Upload size={18} /> Import Excel
              <input type="file" className="hidden" onChange={handleImport} accept=".xlsx, .xls" />
            </label>
            <button 
              onClick={handleDownloadTemplate}
              title="Download Template Excel"
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
            >
              <Download size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari siswa..." 
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <select 
            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
          >
            <option value="name">Nama</option>
            <option value="rombel">Rombel</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
          >
            <Download size={18} /> Export
          </button>
          <button 
            onClick={handleClear}
            className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-xl font-semibold hover:bg-red-100 transition-colors"
          >
            <Trash2 size={18} /> Kosongkan
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-12 text-center">No</th>
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nama Lengkap</th>
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">NIPD</th>
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">JK</th>
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">NISN</th>
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Rombel</th>
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tempat, Tgl Lahir</th>
                <th className="px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredStudents.map((student, idx) => (
                <tr key={student.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-4 py-4 text-sm text-gray-500 text-center">{idx + 1}</td>
                  <td className="px-4 py-4">
                    <div className="font-semibold text-gray-900">{student.name}</div>
                    <div className="text-xs text-gray-400 font-mono">{student.nik}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600">{student.nipd}</td>
                  <td className="px-4 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-md text-[10px] font-bold uppercase",
                      student.gender === 'L' ? "bg-blue-50 text-blue-600" : "bg-pink-50 text-pink-600"
                    )}>
                      {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600">{student.nisn}</td>
                  <td className="px-4 py-4">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-md text-xs font-medium">
                      {student.rombel}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600">
                    {student.pob}, {student.dob}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => { setEditingStudent(student); setIsModalOpen(true); }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(student.id!)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                    Tidak ada data siswa ditemukan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Footer Stats */}
        <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Total Siswa:</span>
              <span className="font-bold text-gray-900">{students.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500">Laki-laki:</span>
              <span className="font-bold text-gray-900">{students.filter(s => s.gender === 'L').length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-pink-500">Perempuan:</span>
              <span className="font-bold text-gray-900">{students.filter(s => s.gender === 'P').length}</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">
            Menampilkan {filteredStudents.length} dari {students.length} data
          </div>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingStudent ? "Edit Data Siswa" : "Tambah Siswa Baru"}
      >
        <StudentForm 
          initialData={editingStudent} 
          rombels={rombels}
          onSuccess={() => { setIsModalOpen(false); onUpdate(); }} 
        />
      </Modal>
    </motion.div>
  );
}

function StudentForm({ initialData, rombels, onSuccess }: { initialData: Student | null; rombels: Rombel[]; onSuccess: () => void }) {
  const [formData, setFormData] = useState<Partial<Student>>(initialData || {
    name: '',
    nipd: '',
    gender: 'L',
    nisn: '',
    pob: '',
    dob: '',
    nik: '',
    religion: 'Islam',
    address: '',
    rombel: '',
    rt: '',
    rw: '',
    dusun: '',
    desa: '',
    kecamatan: '',
    prev_school: '',
    father_job: '',
    mother_job: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = initialData ? 'PUT' : 'POST';
    const url = initialData ? `/api/students/${initialData.id}` : '/api/students';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    onSuccess();
  };

  const Input = ({ label, name, type = "text" }: { label: string; name: keyof Student; type?: string }) => (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      <input
        type={type}
        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
        value={(formData[name] as string) || ''}
        onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
        required={name === 'name'}
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Input label="Nama Lengkap" name="name" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Jenis Kelamin</label>
          <div className="flex gap-2">
            {['L', 'P'].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setFormData({ ...formData, gender: g as any })}
                className={cn(
                  "flex-1 py-2 rounded-xl text-sm font-semibold transition-all border",
                  formData.gender === g 
                    ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200" 
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                )}
              >
                {g === 'L' ? 'Laki-laki' : 'Perempuan'}
              </button>
            ))}
          </div>
        </div>

        <Input label="NIPD" name="nipd" />
        <Input label="NISN" name="nisn" />
        <Input label="NIK" name="nik" />

        <Input label="Tempat Lahir" name="pob" />
        <Input label="Tanggal Lahir" name="dob" type="date" />
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Agama</label>
          <select
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
            value={formData.religion}
            onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
          >
            {['Islam', 'Kristen', 'Katolik', 'Hindu', 'Budha', 'Konghucu'].map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Rombel</label>
          <select
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
            value={formData.rombel}
            onChange={(e) => setFormData({ ...formData, rombel: e.target.value })}
          >
            <option value="">Pilih Rombel</option>
            {rombels.map(r => (
              <option key={r.id} value={r.name}>{r.name}</option>
            ))}
          </select>
        </div>
        <Input label="Sekolah Asal" name="prev_school" />
        <div className="grid grid-cols-2 gap-2">
          <Input label="RT" name="rt" />
          <Input label="RW" name="rw" />
        </div>

        <Input label="Dusun" name="dusun" />
        <Input label="Desa" name="desa" />
        <Input label="Kecamatan" name="kecamatan" />

        <div className="md:col-span-3">
          <Input label="Alamat Lengkap" name="address" />
        </div>

        <Input label="Pekerjaan Ayah" name="father_job" />
        <Input label="Pekerjaan Ibu" name="mother_job" />
      </div>

      <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
        <button 
          type="submit"
          className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
        >
          <Save size={18} /> {initialData ? 'Simpan Perubahan' : 'Tambah Siswa'}
        </button>
      </div>
    </form>
  );
}

function KelompokDasis({ students, rombels, onUpdate }: { students: Student[]; rombels: Rombel[]; onUpdate: () => void | Promise<void> }) {
  const [selectedRombel, setSelectedRombel] = useState<string>('Semua');
  const [activeTab, setActiveTab] = useState<'umur' | 'agama' | 'pekerjaan' | 'wilayah'>('umur');
  const [refDate, setRefDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  const rombelNames = ['Semua', ...rombels.map(r => r.name)];
  const filteredStudents = selectedRombel === 'Semua' 
    ? students 
    : students.filter(s => s.rombel === selectedRombel);

  const getStats = () => {
    if (activeTab === 'umur') {
      const ages = filteredStudents.map(s => differenceInYears(new Date(refDate), new Date(s.dob)));
      const ageGroups = Array.from(new Set(ages)).sort((a, b) => a - b);
      return ageGroups.map(age => ({
        label: `${age} Tahun`,
        total: ages.filter(a => a === age).length,
        l: filteredStudents.filter(s => differenceInYears(new Date(refDate), new Date(s.dob)) === age && s.gender === 'L').length,
        p: filteredStudents.filter(s => differenceInYears(new Date(refDate), new Date(s.dob)) === age && s.gender === 'P').length,
      }));
    }
    
    const key = activeTab === 'agama' ? 'religion' : activeTab === 'pekerjaan' ? 'father_job' : 'desa';
    const values = Array.from(new Set(filteredStudents.map(s => (s as any)[key]))).filter(Boolean);
    return values.map(val => ({
      label: val,
      total: filteredStudents.filter(s => (s as any)[key] === val).length,
      l: filteredStudents.filter(s => (s as any)[key] === val && s.gender === 'L').length,
      p: filteredStudents.filter(s => (s as any)[key] === val && s.gender === 'P').length,
    }));
  };

  const stats = getStats();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex gap-6 h-[calc(100vh-200px)]"
    >
      {/* Sidebar Rombel */}
      <div className="w-64 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Pilih Rombel</h3>
          <button 
            onClick={() => setIsManageModalOpen(true)}
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Kelola Rombel"
          >
            <SettingsIcon size={14} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {rombelNames.map(r => (
            <button
              key={r}
              onClick={() => setSelectedRombel(r)}
              className={cn(
                "w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-between group",
                selectedRombel === r 
                  ? "bg-blue-50 text-blue-600" 
                  : "text-gray-600 hover:bg-gray-50"
              )}
            >
              {r}
              <ChevronRight size={14} className={cn("transition-transform", selectedRombel === r ? "translate-x-1" : "opacity-0 group-hover:opacity-100")} />
            </button>
          ))}
        </div>
        <div className="p-4 bg-gray-50 rounded-b-2xl border-t border-gray-100">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-400">TOTAL SISWA</span>
            <span className="text-gray-900">{filteredStudents.length}</span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Sub-Tabs */}
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex gap-1">
          {[
            { id: 'umur', label: 'Berdasarkan Umur' },
            { id: 'agama', label: 'Agama' },
            { id: 'pekerjaan', label: 'Pekerjaan Orang Tua' },
            { id: 'wilayah', label: 'Wilayah/Desa' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={cn(
                "flex-1 py-2 rounded-xl text-sm font-semibold transition-all",
                activeTab === t.id 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                  : "text-gray-500 hover:bg-gray-50"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
          {/* Stats Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Rekapitulasi</h3>
              {activeTab === 'umur' && (
                <input 
                  type="date" 
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none"
                  value={refDate}
                  onChange={(e) => setRefDate(e.target.value)}
                />
              )}
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase">Kategori</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase text-center">L</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase text-center">P</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase text-center">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.map((s, i) => (
                    <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">{s.label}</td>
                      <td className="px-4 py-3 text-sm text-center text-blue-600 font-bold">{s.l}</td>
                      <td className="px-4 py-3 text-sm text-center text-pink-600 font-bold">{s.p}</td>
                      <td className="px-4 py-3 text-sm text-center font-black text-gray-900">{s.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50/30">
              <button className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all">
                <Download size={16} /> Export Rekap
              </button>
            </div>
          </div>

          {/* List Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Daftar Siswa</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase">Nama</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase">JK</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase">Rombel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredStudents.map((s, i) => (
                    <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">{s.name}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{s.gender}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{s.rombel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50/30">
              <button className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all">
                <Download size={16} /> Export Daftar
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal 
        isOpen={isManageModalOpen} 
        onClose={() => setIsManageModalOpen(false)} 
        title="Kelola Grup Rombel"
      >
        <RombelManager rombels={rombels} onUpdate={onUpdate} />
      </Modal>
    </motion.div>
  );
}

function RombelManager({ rombels, onUpdate }: { rombels: Rombel[]; onUpdate: () => void | Promise<void> }) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await fetch('/api/rombels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName })
    });
    setNewName('');
    onUpdate();
  };

  const handleUpdate = async (id: number) => {
    if (!editName.trim()) return;
    await fetch(`/api/rombels/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editName })
    });
    setEditingId(null);
    onUpdate();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus rombel ini?')) return;
    await fetch(`/api/rombels/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          placeholder="Nama Rombel Baru..."
          className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          Tambah
        </button>
      </form>

      <div className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white border-b border-gray-100">
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase">Nama Rombel</th>
              <th className="px-4 py-3 text-[10px] font-bold text-gray-400 uppercase text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rombels.map(r => (
              <tr key={r.id} className="hover:bg-white transition-colors group">
                <td className="px-4 py-3">
                  {editingId === r.id ? (
                    <input
                      type="text"
                      className="w-full px-2 py-1 border border-blue-500 rounded-md text-sm focus:outline-none"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && handleUpdate(r.id!)}
                    />
                  ) : (
                    <span className="text-sm font-medium text-gray-700">{r.name}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {editingId === r.id ? (
                      <>
                        <button 
                          onClick={() => handleUpdate(r.id!)}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Save size={14} />
                        </button>
                        <button 
                          onClick={() => setEditingId(null)}
                          className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          onClick={() => { setEditingId(r.id!); setEditName(r.name); }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(r.id!)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {rombels.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-8 text-center text-gray-400 text-sm italic">
                  Belum ada rombel yang dibuat
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


function DataSekolah({ schoolInfo, onUpdate }: { schoolInfo: SchoolInfo; onUpdate: () => void | Promise<void> }) {
  const [formData, setFormData] = useState(schoolInfo);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch('/api/school', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      onUpdate();
      alert('Data sekolah berhasil disimpan');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
        <div className="bg-blue-600 p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold">Identitas Sekolah</h2>
            <p className="text-blue-100 text-sm mt-1">Konfigurasi informasi dasar sekolah dan kepala sekolah</p>
          </div>
          <School className="absolute right-[-20px] bottom-[-20px] text-blue-500/30 w-48 h-48 -rotate-12" />
        </div>
        
        <form onSubmit={handleSave} className="p-8 space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Nama Sekolah</label>
            <input
              type="text"
              className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-gray-900"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Nama Kepala Sekolah</label>
            <input
              type="text"
              className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-gray-900"
              value={formData.principal_name}
              onChange={(e) => setFormData({ ...formData, principal_name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">NIP / NIK / NIGY Kepsek</label>
            <input
              type="text"
              className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-gray-900"
              value={formData.principal_id}
              onChange={(e) => setFormData({ ...formData, principal_id: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <input
              type="checkbox"
              id="is_plt"
              className="w-5 h-5 rounded-lg border-gray-300 text-blue-600 focus:ring-blue-500"
              checked={formData.is_plt}
              onChange={(e) => setFormData({ ...formData, is_plt: e.target.checked })}
            />
            <label htmlFor="is_plt" className="text-sm font-semibold text-gray-700 cursor-pointer">
              Kepala Sekolah berstatus Plt. (Pelaksana Tugas)
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 disabled:opacity-50"
          >
            {saving ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Save size={20} /> Simpan Data Sekolah
              </>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}

function Settings() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <SettingsIcon size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Sistem</h3>
              <p className="text-xs text-gray-500">Pengaturan inti aplikasi</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer">
              <span className="text-sm font-medium text-gray-700">Mode Gelap</span>
              <div className="w-10 h-5 bg-gray-200 rounded-full relative">
                <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" />
              </div>
            </div>
            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer">
              <span className="text-sm font-medium text-gray-700">Backup Otomatis</span>
              <div className="w-10 h-5 bg-blue-600 rounded-full relative">
                <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <Download size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Database</h3>
              <p className="text-xs text-gray-500">Manajemen data & backup</p>
            </div>
          </div>
          <div className="space-y-3">
            <button className="w-full py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
              Backup Database (.db)
            </button>
            <button className="w-full py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
              Restore Database
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-4 text-gray-400">
          <Users size={40} />
        </div>
        <h3 className="text-xl font-bold text-gray-900">Tentang OLDA</h3>
        <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
          OLDA (Olah Data Siswa) adalah solusi modern untuk manajemen data kependidikan tingkat dasar dan menengah.
        </p>
        <div className="mt-6 pt-6 border-t border-gray-100 flex justify-center gap-8">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pengembang</p>
            <p className="text-sm font-bold text-gray-900">Rahmad Efendi,S.Pd</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Lisensi</p>
            <p className="text-sm font-bold text-gray-900">MIT License</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
