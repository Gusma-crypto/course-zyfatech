import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Shield } from 'lucide-react';

interface AdminLoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onBackToUserLogin: () => void;
  error?: string;
}

export function AdminLogin({ onLogin, onBackToUserLogin, error }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onLogin(email, password);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-2 border-orange-200">
      <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-6 h-6 text-orange-600" />
          <CardTitle>Admin Login</CardTitle>
        </div>
        <CardDescription>Area khusus administrator ZyfaTech</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4 pt-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email Admin</Label>
            <Input
              id="admin-email"
              type="email"
              placeholder="admin@zyfatech.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700" disabled={loading}>
            {loading ? 'Loading...' : 'Login sebagai Admin'}
          </Button>
          <button
            type="button"
            onClick={onBackToUserLogin}
            className="text-sm text-gray-600 hover:underline"
          >
            ← Kembali ke Login User
          </button>
        </CardFooter>
      </form>
    </Card>
  );
}
