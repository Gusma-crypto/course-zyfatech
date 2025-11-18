import { GraduationCap, LogOut } from 'lucide-react';
import { Button } from './ui/button';

interface DashboardProps {
  userName: string;
  onNavigateToCourses: () => void;
  onLogout: () => void;
}

export function Dashboard({ userName, onNavigateToCourses, onLogout }: DashboardProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            <span className="text-xl">ZyfaTech</span>
          </div>
          <Button variant="outline" onClick={onLogout} className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl mb-4">Selamat Datang, {userName}! 👋</h1>
          <p className="text-xl text-gray-600">
            Mulai perjalanan belajar Anda bersama ZyfaTech
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 hover:shadow-xl transition-shadow">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <GraduationCap className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl mb-2">Kursus Saya</h2>
            <p className="text-gray-600 mb-6">
              Akses semua kursus yang sudah Anda beli dan lanjutkan belajar
            </p>
            <Button onClick={onNavigateToCourses} className="w-full">
              Lihat Kursus Saya
            </Button>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl mb-2">Progress Belajar</h2>
            <p className="text-gray-600 mb-6">
              Lacak progress pembelajaran Anda di setiap kursus
            </p>
            <Button variant="outline" className="w-full">
              Lihat Progress
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
