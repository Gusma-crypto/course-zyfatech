import { useState, useEffect } from 'react';
import { GraduationCap, LogOut, BookOpen, Lock } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { PaymentUpload } from './PaymentUpload';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Course {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
  lessons: Array<{
    title: string;
    youtubeUrl: string;
    description: string;
  }>;
}

interface MyCoursesProps {
  accessToken: string;
  onAccessCourse: (course: Course) => void;
  onBackToDashboard: () => void;
  onLogout: () => void;
}

export function MyCourses({ accessToken, onAccessCourse, onBackToDashboard, onLogout }: MyCoursesProps) {
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [ownedCourseIds, setOwnedCourseIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [initializing, setInitializing] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedCourseForPayment, setSelectedCourseForPayment] = useState<Course | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/all-courses`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch courses');
      }

      const data = await response.json();
      setAllCourses(data.courses || []);
      setOwnedCourseIds(data.ownedCourseIds || []);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Gagal memuat kursus');
    } finally {
      setLoading(false);
    }
  };

  const initializeDemoCourses = async () => {
    try {
      setInitializing(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/init-demo`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to initialize demo courses');
      }

      await fetchCourses();
    } catch (err) {
      console.error('Error initializing demo courses:', err);
      setError('Gagal menginisialisasi kursus demo');
    } finally {
      setInitializing(false);
    }
  };

  const handlePaymentSubmit = async (amount: number, proofFile: File) => {
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.readAsDataURL(proofFile);
      
      await new Promise((resolve, reject) => {
        reader.onload = async () => {
          try {
            const proofUrl = reader.result as string;
            
            const response = await fetch(
              `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/payment-proof`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                  courseId: selectedCourseForPayment?.id,
                  amount,
                  proofUrl,
                }),
              }
            );

            if (!response.ok) {
              throw new Error('Failed to submit payment proof');
            }

            alert('Bukti pembayaran berhasil dikirim! Tunggu approval dari admin.');
            setShowPaymentDialog(false);
            setSelectedCourseForPayment(null);
            resolve(true);
          } catch (err) {
            reject(err);
          }
        };
        reader.onerror = reject;
      });
    } catch (err) {
      console.error('Error submitting payment:', err);
      alert('Gagal mengirim bukti pembayaran');
    }
  };

  const handleBuyCourse = (course: Course) => {
    setSelectedCourseForPayment(course);
    setShowPaymentDialog(true);
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const ownedCourses = allCourses.filter(c => ownedCourseIds.includes(c.id));
  const availableCourses = allCourses.filter(c => !ownedCourseIds.includes(c.id));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-xl">ZyfaTech</span>
            </div>
            <Button variant="ghost" onClick={onBackToDashboard}>
              Dashboard
            </Button>
          </div>
          <Button variant="outline" onClick={onLogout} className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-md mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Memuat kursus...</p>
          </div>
        ) : (
          <>
            {/* Owned Courses Section */}
            <div className="mb-12">
              <div className="mb-8">
                <h1 className="text-4xl mb-2">Kursus Saya</h1>
                <p className="text-xl text-gray-600">
                  Kursus yang sudah Anda miliki
                </p>
              </div>

              {ownedCourses.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h2 className="text-2xl mb-2">Belum ada kursus</h2>
                  <p className="text-gray-600 mb-6">
                    Anda belum memiliki kursus. Klik tombol di bawah untuk menambahkan kursus demo atau lihat kursus yang tersedia di bawah.
                  </p>
                  <Button onClick={initializeDemoCourses} disabled={initializing}>
                    {initializing ? 'Menginisialisasi...' : 'Tambahkan Kursus Demo'}
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {ownedCourses.map((course) => (
                    <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="aspect-video w-full overflow-hidden bg-gray-200">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle>{course.title}</CardTitle>
                            <CardDescription>{course.instructor}</CardDescription>
                          </div>
                          <Badge variant="default">Dimiliki</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600">
                          {course.lessons.length} video pembelajaran
                        </p>
                      </CardContent>
                      <CardFooter>
                        <Button 
                          className="w-full" 
                          onClick={() => onAccessCourse(course)}
                        >
                          Akses Kursus
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Available Courses Section */}
            {availableCourses.length > 0 && (
              <div>
                <div className="mb-8">
                  <h2 className="text-3xl mb-2">Kursus Tersedia</h2>
                  <p className="text-lg text-gray-600">
                    Beli kursus baru dan mulai belajar
                  </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {availableCourses.map((course) => (
                    <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="aspect-video w-full overflow-hidden bg-gray-200 relative">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <Lock className="w-12 h-12 text-white" />
                        </div>
                      </div>
                      <CardHeader>
                        <CardTitle>{course.title}</CardTitle>
                        <CardDescription>{course.instructor}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600">
                          {course.lessons.length} video pembelajaran
                        </p>
                      </CardContent>
                      <CardFooter>
                        <Button 
                          className="w-full" 
                          variant="outline"
                          onClick={() => handleBuyCourse(course)}
                        >
                          Beli Kursus
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showPaymentDialog && selectedCourseForPayment && (
        <PaymentUpload
          course={selectedCourseForPayment}
          onSubmit={handlePaymentSubmit}
          onClose={() => {
            setShowPaymentDialog(false);
            setSelectedCourseForPayment(null);
          }}
        />
      )}
    </div>
  );
}