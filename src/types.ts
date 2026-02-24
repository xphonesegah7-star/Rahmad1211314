export interface Student {
  id?: number;
  name: string;
  nipd: string;
  gender: 'L' | 'P';
  nisn: string;
  pob: string;
  dob: string;
  nik: string;
  religion: string;
  address: string;
  rombel: string;
  rt: string;
  rw: string;
  dusun: string;
  desa: string;
  kecamatan: string;
  prev_school: string;
  father_job: string;
  mother_job: string;
}

export interface SchoolInfo {
  name: string;
  principal_name: string;
  principal_id: string;
  is_plt: boolean;
}

export interface Rombel {
  id?: number;
  name: string;
}
