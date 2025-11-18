import { useState, useEffect } from 'react';
import { GraduationCap, LogOut, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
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

interface CoursePlayerProps {
  course: Course;
  accessToken: string;
  onBackToCourses: () => void;
  onLogout: () => void;
}

export function CoursePlayer({ course, accessToken, onBackToCourses, onLogout }: CoursePlayerProps) {
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [progress, setProgress] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);

  const currentLesson = course.lessons[currentLessonIndex];

  // Extract YouTube video ID from URL
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const videoId = currentLesson ? getYouTubeId(currentLesson.youtubeUrl) : null;

  // Load progress from server
  useEffect(() => {
    const fetchProgress = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/course/${course.id}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setProgress(data.progress || {});
        }
      } catch (err) {
        console.error('Error fetching progress:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [course.id, accessToken]);

  const updateProgress = async (lessonIndex: number, completed: boolean) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/progress`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            courseId: course.id,
            lessonIndex,
            completed,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setProgress(data.progress);
      }
    } catch (err) {
      console.error('Error updating progress:', err);
    }
  };

  const handleMarkComplete = () => {
    const newStatus = !progress[currentLessonIndex];
    updateProgress(currentLessonIndex, newStatus);
  };

  const handleNext = () => {
    if (currentLessonIndex < course.lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    }
  };

  const completedCount = Object.values(progress).filter(Boolean).length;
  const progressPercentage = (completedCount / course.lessons.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-xl">ZyfaTech</span>
            </div>
            <Button variant="ghost" onClick={onBackToCourses}>
              Kursus Saya
            </Button>
          </div>
          <Button variant="outline" onClick={onLogout} className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl mb-2">{course.title}</h1>
          <p className="text-gray-600">{course.instructor}</p>
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Progress Kursus</span>
              <span>{completedCount} / {course.lessons.length} selesai</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="p-0">
                {videoId ? (
                  <div className="aspect-video w-full">
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${videoId}`}
                      title={currentLesson.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="rounded-t-lg"
                    />
                  </div>
                ) : (
                  <div className="aspect-video w-full bg-gray-200 flex items-center justify-center">
                    <p className="text-gray-500">Video tidak tersedia</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl mb-4">{currentLesson?.title}</h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {currentLesson?.description}
                </p>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentLessonIndex === 0}
                className="flex-1 flex items-center justify-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </Button>
              
              <Button
                variant={progress[currentLessonIndex] ? "default" : "outline"}
                onClick={handleMarkComplete}
                className="flex-1 flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                {progress[currentLessonIndex] ? 'Selesai ✓' : 'Tandai Selesai'}
              </Button>

              <Button
                variant="outline"
                onClick={handleNext}
                disabled={currentLessonIndex === course.lessons.length - 1}
                className="flex-1 flex items-center justify-center gap-2"
              >
                Selanjutnya
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div>
            <Card>
              <CardContent className="p-4">
                <h3 className="mb-4">Daftar Video</h3>
                <div className="space-y-2">
                  {course.lessons.map((lesson, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentLessonIndex(index)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        index === currentLessonIndex
                          ? 'bg-blue-100 border-2 border-blue-500'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-shrink-0 mt-1">
                          {progress[index] ? (
                            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 bg-gray-300 rounded-full flex items-center justify-center text-xs">
                              {index + 1}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm truncate">{lesson.title}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
