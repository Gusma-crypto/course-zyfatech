import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';

interface Course {
  id: string;
  title: string;
  thumbnail: string;
}

interface PaymentUploadProps {
  course: Course;
  onSubmit: (amount: number, proofFile: File) => Promise<void>;
  onClose: () => void;
}

export function PaymentUpload({ course, onSubmit, onClose }: PaymentUploadProps) {
  const [amount, setAmount] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofFile || !amount) return;

    setLoading(true);
    try {
      await onSubmit(parseInt(amount), proofFile);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Bukti Pembayaran</DialogTitle>
          <DialogDescription>
            Kursus: {course.title}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <Card className="bg-blue-50">
              <CardHeader>
                <CardTitle className="text-lg">Informasi Transfer</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>
                  <strong>Bank:</strong> BCA
                </div>
                <div>
                  <strong>No. Rekening:</strong> 1234567890
                </div>
                <div>
                  <strong>Atas Nama:</strong> ZyfaTech Indonesia
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Label htmlFor="amount">Jumlah Transfer (Rp)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="500000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Bukti Transfer</Label>
              {!proofFile ? (
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-4">
                    Klik untuk upload screenshot/foto bukti transfer
                  </p>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="max-w-xs mx-auto"
                    required
                  />
                </div>
              ) : (
                <div className="relative">
                  <img 
                    src={previewUrl!} 
                    alt="Preview" 
                    className="w-full rounded-lg border-2"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      setProofFile(null);
                      setPreviewUrl(null);
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={loading || !proofFile || !amount}>
              {loading ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
