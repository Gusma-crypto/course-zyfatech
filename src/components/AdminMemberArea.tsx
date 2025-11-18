import { useState, useEffect } from 'react';
import { Shield, LogOut, Mail, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { projectId } from '../utils/supabase/info';

interface Member {
  id: string;
  email: string;
  name: string;
  created_at: string;
  courses: string[];
}

interface AdminMemberAreaProps {
  accessToken: string;
  onBackToDashboard: () => void;
  onLogout: () => void;
}

export function AdminMemberArea({ accessToken, onBackToDashboard, onLogout }: AdminMemberAreaProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/admin/members`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMembers(data.members || []);
      }
    } catch (err) {
      console.error('Error fetching members:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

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
        <div className="mb-8">
          <h1 className="text-4xl mb-2">Member Area</h1>
          <p className="text-xl text-gray-600">Daftar semua member yang terdaftar</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {members.map((member) => (
              <Card key={member.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl mb-2">{member.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          {member.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Bergabung {new Date(member.created_at).toLocaleDateString('id-ID')}
                        </div>
                      </div>
                      <div className="mt-3">
                        <span className="text-sm">
                          Kursus yang dimiliki: <strong>{member.courses.length}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {members.length === 0 && (
              <div className="text-center py-12 text-gray-600">
                Belum ada member yang terdaftar
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
