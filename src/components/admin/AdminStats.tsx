import { useAttendance } from '@/contexts/AttendanceContext';
import { Card, CardContent } from '@/components/ui/card';
import { Users, UserCheck, Clock, Timer } from 'lucide-react';

export function AdminStats() {
  const { getTodayRecords, records } = useAttendance();

  const todayRecords = getTodayRecords();
  const presentToday = todayRecords.length;
  const checkedOut = todayRecords.filter(r => r.status === 'checked-out').length;
  
  // Calculate average hours from completed records
  const completedRecords = records.filter(r => r.totalHours !== null);
  const avgHours = completedRecords.length > 0 
    ? completedRecords.reduce((sum, r) => sum + (r.totalHours || 0), 0) / completedRecords.length 
    : 0;

  const stats = [
    {
      label: 'Total Employees',
      value: '3',
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Present Today',
      value: presentToday.toString(),
      icon: UserCheck,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      label: 'Checked Out',
      value: checkedOut.toString(),
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      label: 'Avg. Hours',
      value: avgHours.toFixed(1),
      icon: Timer,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card 
          key={stat.label} 
          className="border-border/50 shadow-md hover:shadow-lg transition-shadow animate-fade-in"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">{stat.label}</p>
                <p className={`text-xl sm:text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
