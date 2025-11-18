import { useState, useEffect } from 'react';
import { Shield, LogOut, CheckCircle, XCircle, Image as ImageIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { projectId } from '../utils/supabase/info';

interface PaymentRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  proofUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface AdminPaymentManagementProps {
  accessToken: string;
  onBackToDashboard: () => void;
  onLogout: () => void;
}

export function AdminPaymentManagement({ accessToken, onBackToDashboard, onLogout }: AdminPaymentManagementProps) {
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState<string | null>(null);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/admin/payments`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPayments(data.payments || []);
      }
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleApprovePayment = async (paymentId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/admin/payments/${paymentId}/approve`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        fetchPayments();
        alert('Pembayaran disetujui dan akses kursus telah diberikan!');
      }
    } catch (err) {
      console.error('Error approving payment:', err);
    }
  };

  const handleRejectPayment = async (paymentId: string) => {
    if (!confirm('Yakin ingin menolak pembayaran ini?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/admin/payments/${paymentId}/reject`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        fetchPayments();
      }
    } catch (err) {
      console.error('Error rejecting payment:', err);
    }
  };

  const pendingPayments = payments.filter(p => p.status === 'pending');
  const processedPayments = payments.filter(p => p.status !== 'pending');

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
          <h1 className="text-4xl mb-2">Kelola Pembayaran</h1>
          <p className="text-xl text-gray-600">Approve pembayaran dan berikan akses kursus</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Pending Payments */}
            <div>
              <h2 className="text-2xl mb-4">
                Menunggu Approval {pendingPayments.length > 0 && (
                  <Badge variant="default" className="ml-2">{pendingPayments.length}</Badge>
                )}
              </h2>
              
              {pendingPayments.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-gray-600">
                    Tidak ada pembayaran yang menunggu approval
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pendingPayments.map((payment) => (
                    <Card key={payment.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle>{payment.courseTitle}</CardTitle>
                            <CardDescription>
                              {payment.userName} ({payment.userEmail})
                            </CardDescription>
                          </div>
                          <Badge>Pending</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Jumlah Transfer</p>
                            <p className="text-xl">Rp {payment.amount.toLocaleString('id-ID')}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Tanggal Request</p>
                            <p>{new Date(payment.created_at).toLocaleString('id-ID')}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-2">Bukti Transfer</p>
                          <div 
                            className="border-2 border-dashed rounded-lg p-4 cursor-pointer hover:border-blue-500 transition-colors"
                            onClick={() => setSelectedProof(payment.proofUrl)}
                          >
                            <div className="flex items-center gap-2 text-blue-600">
                              <ImageIcon className="w-5 h-5" />
                              <span>Klik untuk melihat bukti transfer</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => handleApprovePayment(payment.id)}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve & Berikan Akses
                          </Button>
                          <Button 
                            variant="outline"
                            className="flex-1 text-red-600 hover:text-red-700"
                            onClick={() => handleRejectPayment(payment.id)}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Tolak
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Processed Payments */}
            {processedPayments.length > 0 && (
              <div>
                <h2 className="text-2xl mb-4">Riwayat Pembayaran</h2>
                <div className="space-y-4">
                  {processedPayments.map((payment) => (
                    <Card key={payment.id} className="opacity-75">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="mb-1">{payment.courseTitle}</h3>
                            <p className="text-sm text-gray-600">
                              {payment.userName} - Rp {payment.amount.toLocaleString('id-ID')}
                            </p>
                          </div>
                          <Badge variant={payment.status === 'approved' ? 'default' : 'destructive'}>
                            {payment.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={selectedProof !== null} onOpenChange={() => setSelectedProof(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Bukti Transfer</DialogTitle>
          </DialogHeader>
          {selectedProof && (
            <div className="mt-4">
              <img 
                src={selectedProof} 
                alt="Bukti Transfer" 
                className="w-full rounded-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
