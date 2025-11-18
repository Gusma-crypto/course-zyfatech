import { useState, useEffect } from 'react';
import { Shield, LogOut, Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { projectId } from '../utils/supabase/info';

interface Lesson {
  title: string;
  youtubeUrl: string;
  description: string;
}

interface Course {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
  lessons: Lesson[];
}

interface AdminCourseManagementProps {
  accessToken: string;
  onBackToDashboard: () => void;
  onLogout: () => void;
}

export function AdminCourseManagement({ accessToken, onBackToDashboard, onLogout }: AdminCourseManagementProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    instructor: '',
    thumbnail: '',
    lessons: [{ title: '', youtubeUrl: '', description: '' }]
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/admin/courses`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCourses(data.courses || []);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleSaveCourse = async () => {
    try {
      const courseData = {
        ...formData,
        id: editingCourse?.id || `course-${Date.now()}`,
      };

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/admin/courses`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(courseData),
        }
      );

      if (response.ok) {
        setShowDialog(false);
        setEditingCourse(null);
        setFormData({
          title: '',
          instructor: '',
          thumbnail: '',
          lessons: [{ title: '', youtubeUrl: '', description: '' }]
        });
        fetchCourses();
      }
    } catch (err) {
      console.error('Error saving course:', err);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Yakin ingin menghapus kursus ini?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/admin/courses/${courseId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        fetchCourses();
      }
    } catch (err) {
      console.error('Error deleting course:', err);
    }
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      instructor: course.instructor,
      thumbnail: course.thumbnail,
      lessons: course.lessons,
    });
    setShowDialog(true);
  };

  const addLesson = () => {
    setFormData({
      ...formData,
      lessons: [...formData.lessons, { title: '', youtubeUrl: '', description: '' }]
    });
  };

  const removeLesson = (index: number) => {
    setFormData({
      ...formData,
      lessons: formData.lessons.filter((_, i) => i !== index)
    });
  };

  const updateLesson = (index: number, field: keyof Lesson, value: string) => {
    const newLessons = [...formData.lessons];
    newLessons[index][field] = value;
    setFormData({ ...formData, lessons: newLessons });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100">
      <nav className="bg-white shadow-sm border-b-2 border-orange-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-orange-600" />
              <span className="text-xl">ZyfaTech Admin</span>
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl mb-2">Kelola Kursus</h1>
            <p className="text-xl text-gray-600">Tambah, edit, atau hapus kursus</p>
          </div>
          <Button onClick={() => {
            setEditingCourse(null);
            setFormData({
              title: '',
              instructor: '',
              thumbnail: '',
              lessons: [{ title: '', youtubeUrl: '', description: '' }]
            });
            setShowDialog(true);
          }} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tambah Kursus
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id}>
                <div className="aspect-video w-full overflow-hidden bg-gray-200">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardHeader>
                  <CardTitle>{course.title}</CardTitle>
                  <CardDescription>{course.instructor}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-gray-600">
                    {course.lessons.length} video pembelajaran
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => handleEditCourse(course)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteCourse(course.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCourse ? 'Edit Kursus' : 'Tambah Kursus Baru'}</DialogTitle>
            <DialogDescription>
              Isi informasi kursus dan video pembelajaran
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Judul Kursus</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Web Development Fundamentals"
              />
            </div>

            <div className="space-y-2">
              <Label>Instruktur</Label>
              <Input
                value={formData.instructor}
                onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                placeholder="ZyfaTech Academy"
              />
            </div>

            <div className="space-y-2">
              <Label>URL Thumbnail</Label>
              <Input
                value={formData.thumbnail}
                onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                placeholder="https://images.unsplash.com/photo-..."
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Video Pembelajaran</Label>
                <Button type="button" size="sm" onClick={addLesson}>
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Video
                </Button>
              </div>

              {formData.lessons.map((lesson, index) => (
                <Card key={index}>
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Video {index + 1}</span>
                      {formData.lessons.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLesson(index)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <Input
                      placeholder="Judul Video"
                      value={lesson.title}
                      onChange={(e) => updateLesson(index, 'title', e.target.value)}
                    />
                    <Input
                      placeholder="URL YouTube"
                      value={lesson.youtubeUrl}
                      onChange={(e) => updateLesson(index, 'youtubeUrl', e.target.value)}
                    />
                    <Textarea
                      placeholder="Deskripsi video"
                      value={lesson.description}
                      onChange={(e) => updateLesson(index, 'description', e.target.value)}
                      rows={3}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Batal
            </Button>
            <Button onClick={handleSaveCourse}>
              {editingCourse ? 'Update Kursus' : 'Simpan Kursus'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
