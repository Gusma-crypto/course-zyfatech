import { Shield, LogOut, BookOpen, Users, CreditCard } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface AdminDashboardProps {
  onNavigateToCourses: () => void;
  onNavigateToMembers: () => void;
  onNavigateToPayments: () => void;
  onLogout: () => void;
}

export function AdminDashboard({ 
  onNavigateToCourses, 
  onNavigateToMembers, 
  onNavigateToPayments,
  onLogout 
}: AdminDashboardProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100">
      <nav className="bg-white shadow-sm border-b-2 border-orange-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-orange-600" />
            <div>
              <span className="text-xl">ZyfaTech Admin</span>
              <p className="text-xs text-gray-600">Administrator Panel</p>
            </div>
          </div>
          <Button variant="outline" onClick={onLogout} className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl mb-2">Admin Dashboard</h1>
          <p className="text-xl text-gray-600">
            Kelola kursus, member, dan pembayaran
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-orange-200" onClick={onNavigateToCourses}>
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>Kelola Kursus</CardTitle>
              <CardDescription>
                Tambah, edit, atau hapus kursus yang tersedia
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Kelola Kursus</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-orange-200" onClick={onNavigateToMembers}>
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle>Member Area</CardTitle>
              <CardDescription>
                Lihat dan kelola semua member yang terdaftar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Lihat Member</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-orange-200" onClick={onNavigateToPayments}>
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <CreditCard className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle>Pembayaran</CardTitle>
              <CardDescription>
                Approve pembayaran transfer dan berikan akses kursus
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Kelola Pembayaran</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
