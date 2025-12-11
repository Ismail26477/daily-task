import { AppHeader } from '@/components/layout/AppHeader';
import { CheckInOutButtons } from '@/components/attendance/CheckInOutButtons';
import { DailySummary } from '@/components/attendance/DailySummary';
import { AttendanceHistory } from '@/components/attendance/AttendanceHistory';
import { useAuth } from '@/contexts/AuthContext';

export default function EmployeeDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="container max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Welcome Section */}
        <div className="text-center space-y-2 animate-fade-in">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
            Welcome, {user?.name?.split(' ')[0]}!
          </h2>
          <p className="text-muted-foreground">
            Mark your attendance for today
          </p>
        </div>

        {/* Check In/Out Buttons */}
        <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
          <CheckInOutButtons />
        </div>

        {/* Today's Summary */}
        <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
          <DailySummary />
        </div>

        {/* Attendance History */}
        <div className="animate-fade-in" style={{ animationDelay: '300ms' }}>
          <AttendanceHistory />
        </div>
      </main>
    </div>
  );
}
