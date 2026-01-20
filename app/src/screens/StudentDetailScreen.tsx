import { Prep1stColors } from '@/constants/theme';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { getClassById, getStudyLogsByStudent, getStudyLogsByStudentAndClass, getUserById } from '../services/backend';
import { StudyLog, User } from '../types';

export default function StudentDetailScreen() {
  const { studentId, classId } = useLocalSearchParams<{ studentId: string; classId?: string }>();
  const [student, setStudent] = useState<User | null>(null);
  const [logs, setLogs] = useState<StudyLog[]>([]);
  const [totalHours, setTotalHours] = useState(0);
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [selectedImage, setSelectedImage] = useState<{ uris: string[]; index: number } | null>(null);
  const [className, setClassName] = useState<string | null>(null);

  useEffect(() => {
    if (studentId) {
      loadStudentData();
    }
  }, [studentId, classId]);

  const loadStudentData = async () => {
    if (!studentId) return;

    try {
      const studentData = await getUserById(studentId);
      setStudent(studentData);

      if (studentData) {
        let studyLogs;
        if (classId) {
          studyLogs = await getStudyLogsByStudentAndClass(studentId, classId);
          const classData = await getClassById(classId);
          setClassName(classData?.name || null);
        } else {
          studyLogs = await getStudyLogsByStudent(studentId);
          setClassName(null);
        }
        const sorted = studyLogs.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        setLogs(sorted);

        const total = sorted.reduce((sum, log) => sum + log.hours, 0);
        setTotalHours(total);

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weeklyLogs = sorted.filter(
          (log) => new Date(log.date) >= weekAgo
        );
        const weeklyTotal = weeklyLogs.reduce((sum, log) => sum + log.hours, 0);
        setWeeklyHours(weeklyTotal);
      }
    } catch (error) {
      console.error('Error loading student data:', error);
    }
  };

  const formatDate = (dateString: string) => {
    // Parse YYYY-MM-DD format and create date in local timezone
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (log: StudyLog) => {
    const minutes = log.minutes || Math.round(log.hours * 60);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${mins}m`;
    }
  };

  const getImagesFromLog = (log: StudyLog): string[] => {
    if (log.imageUris && log.imageUris.length > 0) {
      return log.imageUris;
    }
    if (log.imageUri) {
      return [log.imageUri];
    }
    return [];
  };

  const handleImagePress = (log: StudyLog, imageIndex: number) => {
    const images = getImagesFromLog(log);
    if (images.length > 0) {
      setSelectedImage({
        uris: images,
        index: imageIndex,
      });
    }
  };

  const handleNextImage = () => {
    if (!selectedImage) return;
    const nextIndex = (selectedImage.index + 1) % selectedImage.uris.length;
    setSelectedImage({
      ...selectedImage,
      index: nextIndex,
    });
  };

  const handlePrevImage = () => {
    if (!selectedImage) return;
    const prevIndex = (selectedImage.index - 1 + selectedImage.uris.length) % selectedImage.uris.length;
    setSelectedImage({
      ...selectedImage,
      index: prevIndex,
    });
  };

  if (!student) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>
          {student?.name || 'Student Details'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.studentInfoCard}>
          <Text style={styles.studentName}>
            {student.name}
          </Text>
          <Text style={styles.studentEmail}>{student.email}</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {weeklyHours.toFixed(1)}
            </Text>
            <Text style={styles.statLabel}>Hours This Week</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {totalHours.toFixed(1)}
            </Text>
            <Text style={styles.statLabel}>Total Hours</Text>
          </View>
        </View>

        <View style={styles.logsHeader}>
          <Text style={styles.sectionTitle}>
            Study Logs ({logs.length})
          </Text>
        </View>

        {logs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No study logs yet</Text>
          </View>
        ) : (
          <View style={styles.logsContainer}>
            {logs.map((log) => (
              <View key={log.id} style={styles.logCard}>
                <View style={styles.logHeader}>
                  <View style={styles.logDateContainer}>
                    <Text style={styles.logDate}>
                      {formatDate(log.date)}
                    </Text>
                    {log.subject && (
                      <Text style={styles.logSubject}>{log.subject}</Text>
                    )}
                  </View>
                  <Text style={styles.logHours}>
                    {formatTime(log)}
                  </Text>
                </View>
                {(() => {
                  const images = getImagesFromLog(log);
                  return images.length > 0 && (
                    <View style={styles.imagesContainer}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScrollView}>
                        {images.map((imageUri, imageIndex) => (
                          <TouchableOpacity
                            key={imageIndex}
                            style={styles.imageWrapper}
                            onPress={() => handleImagePress(log, imageIndex)}>
                            <Image
                              source={{ uri: imageUri }}
                              style={styles.logImage}
                              contentFit="cover"
                            />
                            <View style={styles.imageOverlay}>
                              <Text style={styles.imageOverlayText}>Tap to enlarge</Text>
                            </View>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                      {images.length > 1 && (
                        <Text style={styles.imagesCountText}>
                          {images.length} images - Tap to view full screen
                        </Text>
                      )}
                    </View>
                  );
                })()}
                {log.notes && (
                  <Text style={styles.logNotes}>{log.notes}</Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Full Screen Image Modal */}
      {selectedImage && (
        <Modal
          visible={true}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSelectedImage(null)}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setSelectedImage(null)}>
              <Text style={styles.modalCloseText}>✕ Close</Text>
            </TouchableOpacity>
            
            <View style={styles.modalImageWrapper}>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                contentOffset={{ x: Dimensions.get('window').width * selectedImage.index, y: 0 }}
                onMomentumScrollEnd={(event) => {
                  const currentIndex = Math.round(
                    event.nativeEvent.contentOffset.x / Dimensions.get('window').width
                  );
                  setSelectedImage({
                    ...selectedImage,
                    index: currentIndex,
                  });
                }}
                contentContainerStyle={styles.modalScrollContent}
                scrollEventThrottle={16}>
                {selectedImage.uris.map((imageUri, imageIndex) => (
                  <View key={imageIndex} style={styles.modalImageContainer}>
                    <ScrollView
                      maximumZoomScale={5}
                      minimumZoomScale={1}
                      showsVerticalScrollIndicator={false}
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.zoomContainer}
                      style={styles.zoomScrollView}
                      bouncesZoom={true}
                      scrollEventThrottle={16}
                      centerContent={Platform.OS === 'android'}
                      nestedScrollEnabled={Platform.OS === 'android'}
                      overScrollMode={Platform.OS === 'android' ? 'always' : 'auto'}>
                      <Image
                        source={{ uri: imageUri }}
                        style={styles.modalImage}
                        contentFit="contain"
                      />
                    </ScrollView>
                  </View>
                ))}
              </ScrollView>
            </View>

            {selectedImage.uris.length > 1 && (
              <View style={styles.modalNavContainer}>
                <TouchableOpacity
                  style={styles.modalNavButton}
                  onPress={handlePrevImage}>
                  <Text style={styles.modalNavButtonText}>‹</Text>
                </TouchableOpacity>
                <Text style={styles.modalNavText}>
                  {selectedImage.index + 1} / {selectedImage.uris.length}
                </Text>
                <TouchableOpacity
                  style={styles.modalNavButton}
                  onPress={handleNextImage}>
                  <Text style={styles.modalNavButtonText}>›</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Prep1stColors.purple,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: Prep1stColors.purple,
  },
  backButton: {
    fontSize: 16,
    color: Prep1stColors.gold,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Prep1stColors.white,
  },
  placeholder: {
    width: 60,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Prep1stColors.white,
    fontSize: 16,
  },
  content: {
    flex: 1,
    backgroundColor: Prep1stColors.purple,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 0,
  },
  studentInfoCard: {
    backgroundColor: Prep1stColors.gold,
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  studentName: {
    fontSize: 24,
    marginBottom: 8,
    color: Prep1stColors.white,
    fontWeight: '700',
  },
  studentEmail: {
    fontSize: 16,
    color: Prep1stColors.white,
    opacity: 0.9,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: Prep1stColors.gold,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statValue: {
    fontSize: 28,
    marginBottom: 4,
    color: Prep1stColors.white,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 14,
    color: Prep1stColors.white,
    opacity: 0.95,
    textAlign: 'center',
    fontWeight: '600',
  },
  logsHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Prep1stColors.white,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 48,
  },
  emptyText: {
    fontSize: 18,
    opacity: 0.8,
    color: Prep1stColors.white,
  },
  logsContainer: {
    gap: 12,
  },
  logCard: {
    backgroundColor: Prep1stColors.gold,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  logDateContainer: {
    flex: 1,
  },
  logDate: {
    fontSize: 16,
    marginBottom: 4,
    color: Prep1stColors.white,
    fontWeight: '700',
  },
  logSubject: {
    fontSize: 14,
    color: Prep1stColors.white,
    opacity: 0.9,
    fontWeight: '500',
  },
  logHours: {
    fontSize: 20,
    color: Prep1stColors.white,
    fontWeight: '700',
  },
  imagesContainer: {
    marginTop: 12,
    marginBottom: 8,
  },
  imagesScrollView: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  imageWrapper: {
    marginRight: 12,
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
  },
  logImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  imageOverlayText: {
    color: Prep1stColors.white,
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '600',
  },
  imagesCountText: {
    color: Prep1stColors.white,
    fontSize: 12,
    marginTop: 8,
    opacity: 0.8,
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  modalCloseText: {
    color: Prep1stColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  modalImageWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScrollContent: {
    alignItems: 'center',
  },
  modalImageContainer: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height - 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomScrollView: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height - 150,
  },
  zoomContainer: {
    width: Dimensions.get('window').width,
    minHeight: Dimensions.get('window').height - 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImage: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height - 150,
    ...(Platform.OS === 'android' && {
      resizeMode: 'contain',
    }),
  },
  modalNavContainer: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    gap: 16,
  },
  modalNavButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalNavButtonText: {
    color: Prep1stColors.white,
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalNavText: {
    color: Prep1stColors.white,
    fontSize: 16,
    fontWeight: '600',
    minWidth: 60,
    textAlign: 'center',
  },
  logNotes: {
    fontSize: 14,
    color: Prep1stColors.white,
    opacity: 0.9,
    marginTop: 8,
  },
});

