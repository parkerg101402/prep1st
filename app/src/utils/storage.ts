import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { User, StudyLog, StudentWithHours, Class } from '../types';

// Helper function to get local date string (YYYY-MM-DD) to avoid timezone issues
export const getLocalDateString = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Image storage directory
const IMAGE_DIR = `${FileSystem.documentDirectory}study_images/`;

// Ensure image directory exists
const ensureImageDirectory = async (): Promise<void> => {
  const dirInfo = await FileSystem.getInfoAsync(IMAGE_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(IMAGE_DIR, { intermediates: true });
  }
};

// Copy images to permanent storage and return permanent URIs
export const saveImagesPermanently = async (imageUris: string[]): Promise<string[]> => {
  await ensureImageDirectory();
  const permanentUris: string[] = [];
  const documentDir = FileSystem.documentDirectory || '';

  for (const uri of imageUris) {
    // Skip if already a permanent URI (starts with documentDirectory)
    if (uri.startsWith(documentDir)) {
      permanentUris.push(uri);
      continue;
    }

    // Generate unique filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const extension = uri.split('.').pop()?.split('?')[0] || 'jpg'; // Remove query params if present
    const filename = `${timestamp}_${random}.${extension}`;
    const permanentUri = `${IMAGE_DIR}${filename}`;

    try {
      // Copy the file to permanent storage
      await FileSystem.copyAsync({
        from: uri,
        to: permanentUri,
      });
      permanentUris.push(permanentUri);
    } catch (error) {
      console.error('Error copying image:', error);
      // Fallback to original URI if copy fails
      permanentUris.push(uri);
    }
  }

  return permanentUris;
};

const STORAGE_KEYS = {
  USERS: 'prep1st_users',
  STUDY_LOGS: 'prep1st_study_logs',
  CURRENT_USER: 'prep1st_current_user',
  CLASSES: 'prep1st_classes',
};

// User Management
export const saveUser = async (user: User): Promise<void> => {
  const users = await getUsers();
  const existingIndex = users.findIndex((u) => u.id === user.id);
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

export const getUsers = async (): Promise<User[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : [];
};

export const getUserById = async (id: string): Promise<User | null> => {
  const users = await getUsers();
  return users.find((u) => u.id === id) || null;
};

export const getStudents = async (): Promise<User[]> => {
  const users = await getUsers();
  return users.filter((u) => u.role === 'student');
};

// Study Logs
export const saveStudyLog = async (log: StudyLog): Promise<void> => {
  const logs = await getStudyLogs();
  // Ensure minutes field exists (for backward compatibility)
  if (!log.minutes && log.hours) {
    log.minutes = Math.round(log.hours * 60);
  }
  // Handle backward compatibility: if imageUri exists but no imageUris, create array
  if (log.imageUri && !log.imageUris) {
    log.imageUris = [log.imageUri];
  }
  // If imageUris exists but no imageUri, set imageUri to first image
  if (log.imageUris && log.imageUris.length > 0 && !log.imageUri) {
    log.imageUri = log.imageUris[0];
  }
  const existingIndex = logs.findIndex((l) => l.id === log.id);
  if (existingIndex >= 0) {
    logs[existingIndex] = log;
  } else {
    logs.push(log);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.STUDY_LOGS, JSON.stringify(logs));
};

export const getStudyLogs = async (): Promise<StudyLog[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.STUDY_LOGS);
  return data ? JSON.parse(data) : [];
};

export const getStudyLogsByStudent = async (studentId: string): Promise<StudyLog[]> => {
  const logs = await getStudyLogs();
  return logs.filter((log) => log.studentId === studentId);
};

export const deleteStudyLog = async (logId: string): Promise<void> => {
  const logs = await getStudyLogs();
  const filtered = logs.filter((l) => l.id !== logId);
  await AsyncStorage.setItem(STORAGE_KEYS.STUDY_LOGS, JSON.stringify(filtered));
};

// Get students with their hours aggregated
export const getStudentsWithHours = async (): Promise<StudentWithHours[]> => {
  const students = await getStudents();
  const logs = await getStudyLogs();
  
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  return students.map((student) => {
    const studentLogs = logs.filter((log) => log.studentId === student.id);
    const totalHours = studentLogs.reduce((sum, log) => sum + log.hours, 0);
    const weeklyLogs = studentLogs.filter(
      (log) => new Date(log.date) >= weekAgo
    );
    const weeklyHours = weeklyLogs.reduce((sum, log) => sum + log.hours, 0);
    
    return {
      ...student,
      totalHours,
      weeklyHours,
      logs: studentLogs.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    };
  });
};

// Current User Session
export const setCurrentUser = async (user: User | null): Promise<void> => {
  if (user) {
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

// User authentication
export const authenticateUser = async (email: string, password: string): Promise<User | null> => {
  const users = await getUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
  );
  return user || null;
};

export const checkEmailExists = async (email: string): Promise<boolean> => {
  const users = await getUsers();
  return users.some((u) => u.email.toLowerCase() === email.toLowerCase().trim());
};

// Class Management
export const getClasses = async (): Promise<Class[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.CLASSES);
  return data ? JSON.parse(data) : [];
};

export const getClassById = async (id: string): Promise<Class | null> => {
  const classes = await getClasses();
  return classes.find((c) => c.id === id) || null;
};

export const getClassByCode = async (code: string): Promise<Class | null> => {
  const classes = await getClasses();
  return classes.find((c) => c.code === code.trim()) || null;
};

export const getClassesByInstructor = async (instructorId: string): Promise<Class[]> => {
  const classes = await getClasses();
  return classes.filter((c) => c.instructorId === instructorId);
};

export const getClassesByStudent = async (studentId: string): Promise<Class[]> => {
  const classes = await getClasses();
  return classes.filter((c) => c.studentIds.includes(studentId));
};

export const createClass = async (name: string, code: string, instructorId: string): Promise<Class> => {
  const classes = await getClasses();
  
  // Check if code already exists
  const existingClass = classes.find((c) => c.code === code.trim());
  if (existingClass) {
    throw new Error('A class with this code already exists');
  }
  
  const newClass: Class = {
    id: Date.now().toString(),
    name: name.trim(),
    code: code.trim(),
    instructorId,
    studentIds: [],
    createdAt: new Date().toISOString(),
  };
  
  classes.push(newClass);
  await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
  return newClass;
};

export const joinClass = async (classId: string, studentId: string): Promise<void> => {
  const classes = await getClasses();
  const classIndex = classes.findIndex((c) => c.id === classId);
  
  if (classIndex === -1) {
    throw new Error('Class not found');
  }
  
  if (!classes[classIndex].studentIds.includes(studentId)) {
    classes[classIndex].studentIds.push(studentId);
    await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
  }
};

export const leaveClass = async (classId: string, studentId: string): Promise<void> => {
  const classes = await getClasses();
  const classIndex = classes.findIndex((c) => c.id === classId);
  
  if (classIndex === -1) {
    throw new Error('Class not found');
  }
  
  classes[classIndex].studentIds = classes[classIndex].studentIds.filter((id) => id !== studentId);
  await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
};

export const deleteClass = async (classId: string): Promise<void> => {
  const classes = await getClasses();
  const filtered = classes.filter((c) => c.id !== classId);
  await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(filtered));
};

export const getStudyLogsByClass = async (classId: string): Promise<StudyLog[]> => {
  const logs = await getStudyLogs();
  return logs.filter((log) => log.classId === classId);
};

export const getStudyLogsByStudentAndClass = async (studentId: string, classId: string): Promise<StudyLog[]> => {
  const logs = await getStudyLogs();
  return logs.filter((log) => log.studentId === studentId && log.classId === classId);
};

// Initialize with sample data (for development)
export const initializeSampleData = async (): Promise<void> => {
  const existingUsers = await getUsers();
  if (existingUsers.length > 0) {
    // Migrate existing users without passwords to have default password
    const usersToUpdate = existingUsers.filter((u) => !u.password);
    if (usersToUpdate.length > 0) {
      for (const user of usersToUpdate) {
        const updatedUser = { ...user, password: 'password123' }; // Default password for existing users
        await saveUser(updatedUser);
      }
    }
    return; // Already initialized
  }
  
  const sampleUsers: User[] = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@prep1st.com',
      password: 'password123',
      role: 'student',
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@prep1st.com',
      password: 'password123',
      role: 'student',
    },
    {
      id: '3',
      name: 'Instructor',
      email: 'instructor@prep1st.com',
      password: 'password123',
      role: 'instructor',
    },
  ];
  
  for (const user of sampleUsers) {
    await saveUser(user);
  }
  
  // Add some sample study logs
  const today = getLocalDateString();
  const yesterday = getLocalDateString(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const sampleLogs: StudyLog[] = [
    {
      id: 'log1',
      studentId: '1',
      date: today,
      hours: 2.5,
      minutes: 150,
      subject: 'Math',
      notes: 'Practice test review',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log2',
      studentId: '1',
      date: yesterday,
      hours: 1.5,
      minutes: 90,
      subject: 'Reading',
      notes: 'Passage analysis',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log3',
      studentId: '2',
      date: today,
      hours: 3.0,
      minutes: 180,
      subject: 'Writing',
      notes: 'Grammar practice',
      createdAt: new Date().toISOString(),
    },
  ];
  
  for (const log of sampleLogs) {
    await saveStudyLog(log);
  }
};

