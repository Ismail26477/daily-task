import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AttendanceRecord, Location } from '@/types/attendance';
import { format } from 'date-fns';

interface AttendanceContextType {
  records: AttendanceRecord[];
  todayRecord: AttendanceRecord | null;
  checkIn: (employeeId: string, employeeName: string, location: Location) => Promise<AttendanceRecord>;
  checkOut: (recordId: string, location: Location) => Promise<AttendanceRecord>;
  getEmployeeRecords: (employeeId: string) => AttendanceRecord[];
  getTodayRecords: () => AttendanceRecord[];
  getRecordsByDate: (date: string) => AttendanceRecord[];
  getTodayRecordForEmployee: (employeeId: string) => AttendanceRecord | null;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

// Mock initial data
const generateMockRecords = (): AttendanceRecord[] => {
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
  
  return [
    {
      id: '1',
      employeeId: '2',
      employeeName: 'John Smith',
      date: yesterday,
      checkInTime: new Date(Date.now() - 86400000 + 32400000), // 9 AM yesterday
      checkInLocation: { latitude: 40.7128, longitude: -74.0060, address: 'New York, NY' },
      checkOutTime: new Date(Date.now() - 86400000 + 64800000), // 6 PM yesterday
      checkOutLocation: { latitude: 40.7128, longitude: -74.0060, address: 'New York, NY' },
      totalHours: 9,
      status: 'checked-out',
    },
    {
      id: '2',
      employeeId: '3',
      employeeName: 'Sarah Johnson',
      date: yesterday,
      checkInTime: new Date(Date.now() - 86400000 + 30600000), // 8:30 AM yesterday
      checkInLocation: { latitude: 40.7580, longitude: -73.9855, address: 'Manhattan, NY' },
      checkOutTime: new Date(Date.now() - 86400000 + 63000000), // 5:30 PM yesterday
      checkOutLocation: { latitude: 40.7580, longitude: -73.9855, address: 'Manhattan, NY' },
      totalHours: 9,
      status: 'checked-out',
    },
  ];
};

export function AttendanceProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<AttendanceRecord[]>(generateMockRecords);

  const getTodayRecordForEmployee = (employeeId: string): AttendanceRecord | null => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return records.find(r => r.employeeId === employeeId && r.date === today) || null;
  };

  const checkIn = async (employeeId: string, employeeName: string, location: Location): Promise<AttendanceRecord> => {
    const today = format(new Date(), 'yyyy-MM-dd');
    
    // Check if already checked in today
    const existingRecord = getTodayRecordForEmployee(employeeId);
    if (existingRecord) {
      throw new Error('Already checked in today');
    }

    const newRecord: AttendanceRecord = {
      id: Date.now().toString(),
      employeeId,
      employeeName,
      date: today,
      checkInTime: new Date(),
      checkInLocation: location,
      checkOutTime: null,
      checkOutLocation: null,
      totalHours: null,
      status: 'checked-in',
      deviceInfo: {
        browser: navigator.userAgent.split(' ').pop() || 'Unknown',
        userAgent: navigator.userAgent,
      },
    };

    setRecords(prev => [...prev, newRecord]);
    return newRecord;
  };

  const checkOut = async (recordId: string, location: Location): Promise<AttendanceRecord> => {
    const record = records.find(r => r.id === recordId);
    if (!record) {
      throw new Error('Record not found');
    }

    if (record.status === 'checked-out') {
      throw new Error('Already checked out');
    }

    const checkOutTime = new Date();
    const checkInTime = record.checkInTime!;
    const totalHours = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);

    const updatedRecord: AttendanceRecord = {
      ...record,
      checkOutTime,
      checkOutLocation: location,
      totalHours: Math.round(totalHours * 100) / 100,
      status: 'checked-out',
    };

    setRecords(prev => prev.map(r => r.id === recordId ? updatedRecord : r));
    return updatedRecord;
  };

  const getEmployeeRecords = (employeeId: string): AttendanceRecord[] => {
    return records.filter(r => r.employeeId === employeeId).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  };

  const getTodayRecords = (): AttendanceRecord[] => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return records.filter(r => r.date === today);
  };

  const getRecordsByDate = (date: string): AttendanceRecord[] => {
    return records.filter(r => r.date === date);
  };

  return (
    <AttendanceContext.Provider
      value={{
        records,
        todayRecord: null,
        checkIn,
        checkOut,
        getEmployeeRecords,
        getTodayRecords,
        getRecordsByDate,
        getTodayRecordForEmployee,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
}
