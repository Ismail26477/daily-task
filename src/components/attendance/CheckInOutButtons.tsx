import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useAttendance } from '@/contexts/AttendanceContext';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useToast } from '@/hooks/use-toast';
import { LogIn, LogOut, MapPin, Loader2, Target, Building2, MapPinOff } from 'lucide-react';
import { format } from 'date-fns';
import { AttendanceRecord } from '@/types/attendance';
import { isAtOffice, OFFICE_LOCATION } from '@/config/officeLocation';

export function CheckInOutButtons() {
  const { user } = useAuth();
  const { checkIn, checkOut, getTodayRecordForEmployee } = useAttendance();
  const { getCurrentLocation, isLoading: isLoadingLocation, accuracy, location } = useGeolocation();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const todayRecord = user ? getTodayRecordForEmployee(user.id) : null;
  const isCheckedIn = todayRecord?.status === 'checked-in';
  const isCheckedOut = todayRecord?.status === 'checked-out';

  const handleCheckIn = async () => {
    if (!user) return;

    setIsProcessing(true);
    try {
      const location = await getCurrentLocation();
      const record = await checkIn(user.id, user.name, location);
      
      toast({
        title: "✅ Check-in Successful!",
        description: `Checked in at ${format(record.checkInTime!, 'h:mm a')}`,
      });
    } catch (error: any) {
      toast({
        title: "Check-in Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayRecord) return;

    setIsProcessing(true);
    try {
      const location = await getCurrentLocation();
      const record = await checkOut(todayRecord.id, location);
      
      toast({
        title: "👋 Check-out Successful!",
        description: `Checked out at ${format(record.checkOutTime!, 'h:mm a')} • ${record.totalHours?.toFixed(1)} hours worked`,
      });
    } catch (error: any) {
      toast({
        title: "Check-out Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const isLoading = isProcessing || isLoadingLocation;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Check In Button */}
        <Button
          variant="checkin"
          size="jumbo"
          onClick={handleCheckIn}
          disabled={isLoading || isCheckedIn || isCheckedOut}
          className="relative overflow-hidden group"
        >
          {isLoading && !isCheckedIn ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-success-foreground/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <LogIn className="h-8 w-8 mr-3" />
              <span>CHECK IN</span>
            </>
          )}
        </Button>

        {/* Check Out Button */}
        <Button
          variant="checkout"
          size="jumbo"
          onClick={handleCheckOut}
          disabled={isLoading || !isCheckedIn || isCheckedOut}
          className="relative overflow-hidden group"
        >
          {isLoading && isCheckedIn ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-warning-foreground/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <LogOut className="h-8 w-8 mr-3" />
              <span>CHECK OUT</span>
            </>
          )}
        </Button>
      </div>

      {/* Location Info */}
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>Your location will be captured automatically</span>
        </div>
        
        {/* Office Location Status */}
        {location && (
          (() => {
            const officeCheck = isAtOffice(location.latitude, location.longitude);
            return (
              <div className={`flex items-center justify-center gap-3 p-4 rounded-lg border ${
                officeCheck.isWithinGeofence 
                  ? 'bg-success/10 border-success/30' 
                  : 'bg-warning/10 border-warning/30'
              }`}>
                {officeCheck.isWithinGeofence ? (
                  <Building2 className="h-5 w-5 text-success" />
                ) : (
                  <MapPinOff className="h-5 w-5 text-warning" />
                )}
                <div className="text-left">
                  <p className={`text-sm font-semibold ${officeCheck.isWithinGeofence ? 'text-success' : 'text-warning'}`}>
                    {officeCheck.isWithinGeofence ? '✓ At Office Location' : '⚠ Outside Office Area'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {officeCheck.distanceFromOffice < 1000 
                      ? `${officeCheck.distanceFromOffice}m from office`
                      : `${(officeCheck.distanceFromOffice / 1000).toFixed(1)}km from office`
                    }
                  </p>
                </div>
              </div>
            );
          })()
        )}

        {/* GPS Accuracy Indicator */}
        {accuracy !== null && location && (
          <div className="flex items-center justify-center gap-3 p-3 rounded-lg bg-muted/50 border">
            <div className="flex items-center gap-2">
              <Target className={`h-4 w-4 ${accuracy <= 50 ? 'text-success' : accuracy <= 100 ? 'text-warning' : 'text-destructive'}`} />
              <span className="text-sm font-medium">
                GPS Accuracy: <span className={accuracy <= 50 ? 'text-success' : accuracy <= 100 ? 'text-warning' : 'text-destructive'}>{accuracy}m</span>
              </span>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              accuracy <= 50 ? 'bg-success/20 text-success' : 
              accuracy <= 100 ? 'bg-warning/20 text-warning' : 
              'bg-destructive/20 text-destructive'
            }`}>
              {accuracy <= 50 ? 'Excellent' : accuracy <= 100 ? 'Good' : 'Low - try outdoors'}
            </span>
          </div>
        )}

        {/* Current Location Display */}
        {location?.address && (
          <div className="text-center text-xs text-muted-foreground">
            📍 {location.address}
          </div>
        )}

        {/* Office Address Reference */}
        <div className="text-center text-xs text-muted-foreground border-t pt-2">
          <span className="font-medium">Office:</span> {OFFICE_LOCATION.address}
        </div>
      </div>
    </div>
  );
}
