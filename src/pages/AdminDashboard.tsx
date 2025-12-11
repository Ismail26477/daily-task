import { AppHeader } from '@/components/layout/AppHeader';
import { AdminStats } from '@/components/admin/AdminStats';
import { AttendanceTable } from '@/components/admin/AttendanceTable';
import { useAuth } from '@/contexts/AuthContext';
import { Shield } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Admin Header */}
        <div className="flex items-center gap-3 animate-fade-in">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              Admin Dashboard
            </h2>
            <p className="text-muted-foreground">
              Monitor employee attendance in real-time
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
          <AdminStats />
        </div>

        {/* Attendance Table */}
        <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
          <AttendanceTable />
        </div>
      </main>
    </div>
  );
}
