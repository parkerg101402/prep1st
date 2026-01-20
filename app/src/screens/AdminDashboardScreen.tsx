import { Prep1stColors } from '@/constants/theme';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Class, User } from '../types';
import {
    deleteClass,
    deleteClassAndStudents,
    deleteUser,
    getClasses,
    getInstructors,
    getStudents,
} from '../services/backend';

type ViewMode = 'initial' | 'students' | 'instructors' | 'classes' | 'classSelected';

export default function AdminDashboardScreen() {
    const { user, logout } = useAuth();
    const [viewMode, setViewMode] = useState<ViewMode>('initial');
    const [students, setStudents] = useState<User[]>([]);
    const [instructors, setInstructors] = useState<User[]>([]);
    const [classes, setClasses] = useState<Class[]>([]);
    const [selectedClass, setSelectedClass] = useState<Class | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [showDeleteClassModal, setShowDeleteClassModal] = useState(false);

    useEffect(() => {
        if (viewMode === 'students') {
            loadStudents();
        } else if (viewMode === 'instructors') {
            loadInstructors();
        } else if (viewMode === 'classes') {
            loadClasses();
        }
    }, [viewMode]);

    const loadStudents = async () => {
        try {
            const allStudents = await getStudents();
            setStudents(allStudents);
        } catch (error) {
            console.error('Error loading students:', error);
            Alert.alert('Error', 'Failed to load students');
        }
    };

    const loadInstructors = async () => {
        try {
            const allInstructors = await getInstructors();
            setInstructors(allInstructors);
        } catch (error) {
            console.error('Error loading instructors:', error);
            Alert.alert('Error', 'Failed to load instructors');
        }
    };

    const loadClasses = async () => {
        try {
            const allClasses = await getClasses();
            setClasses(allClasses);
        } catch (error) {
            console.error('Error loading classes:', error);
            Alert.alert('Error', 'Failed to load classes');
        }
    };

    const handleDeleteStudent = (student: User) => {
        Alert.alert(
            'Delete Student',
            `Are you sure you want to delete "${student.name}"? This will permanently remove their account and all study logs.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteUser(student.id);
                            await loadStudents();
                            Alert.alert('Success', 'Student deleted successfully');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete student');
                            console.error('Error deleting student:', error);
                        }
                    },
                },
            ]
        );
    };

    const handleDeleteInstructor = (instructor: User) => {
        Alert.alert(
            'Delete Instructor',
            `Are you sure you want to delete "${instructor.name}"? This will permanently remove their account and all classes they created.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteUser(instructor.id);
                            await loadInstructors();
                            Alert.alert('Success', 'Instructor deleted successfully');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete instructor');
                            console.error('Error deleting instructor:', error);
                        }
                    },
                },
            ]
        );
    };

    const handleClassPress = (classItem: Class) => {
        setSelectedClass(classItem);
        setShowDeleteClassModal(true);
    };

    const handleDeleteClass = async (deleteStudents: boolean) => {
        if (!selectedClass) return;

        try {
            if (deleteStudents) {
                await deleteClassAndStudents(selectedClass.id, true);
                Alert.alert('Success', 'Class and all students deleted successfully');
            } else {
                await deleteClass(selectedClass.id);
                Alert.alert('Success', 'Class deleted successfully');
            }
            setShowDeleteClassModal(false);
            setSelectedClass(null);
            await loadClasses();
        } catch (error) {
            Alert.alert('Error', 'Failed to delete class');
            console.error('Error deleting class:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        if (viewMode === 'students') {
            await loadStudents();
        } else if (viewMode === 'instructors') {
            await loadInstructors();
        } else if (viewMode === 'classes') {
            await loadClasses();
        }
        setRefreshing(false);
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await logout();
                    router.replace('/login');
                },
            },
        ]);
    };

    const renderInitialView = () => (
        <View style={styles.container}>
            <View style={styles.initialContainer}>
                <Text style={styles.initialTitle}>Admin Dashboard</Text>
                <Text style={styles.initialSubtitle}>Manage students, instructors, and classes</Text>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={async () => {
                        await loadStudents();
                        setViewMode('students');
                    }}>
                    <Text style={styles.primaryButtonText}>View Students</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={async () => {
                        await loadInstructors();
                        setViewMode('instructors');
                    }}>
                    <Text style={styles.secondaryButtonText}>View Instructors</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={async () => {
                        await loadClasses();
                        setViewMode('classes');
                    }}>
                    <Text style={styles.secondaryButtonText}>View Classes</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.bottomLogoutContainer}>
                <TouchableOpacity onPress={handleLogout} style={styles.bottomLogoutButton}>
                    <Text style={styles.bottomLogoutText}>Logout</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderStudentsView = () => (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => setViewMode('initial')}>
                    <Text style={styles.backButton}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>All Students</Text>
                <View style={styles.placeholder} />
            </View>
            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
                {students.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No students found</Text>
                    </View>
                ) : (
                    <View style={styles.listContainer}>
                        {students.map((student) => (
                            <View key={student.id} style={styles.card}>
                                <View style={styles.cardContent}>
                                    <Text style={styles.cardName}>{student.name}</Text>
                                    <Text style={styles.cardEmail}>{student.email}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => handleDeleteStudent(student)}>
                                    <Text style={styles.deleteButtonText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );

    const renderInstructorsView = () => (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => setViewMode('initial')}>
                    <Text style={styles.backButton}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>All Instructors</Text>
                <View style={styles.placeholder} />
            </View>
            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
                {instructors.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No instructors found</Text>
                    </View>
                ) : (
                    <View style={styles.listContainer}>
                        {instructors.map((instructor) => (
                            <View key={instructor.id} style={styles.card}>
                                <View style={styles.cardContent}>
                                    <Text style={styles.cardName}>{instructor.name}</Text>
                                    <Text style={styles.cardEmail}>{instructor.email}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => handleDeleteInstructor(instructor)}>
                                    <Text style={styles.deleteButtonText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );

    const renderClassesView = () => (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => setViewMode('initial')}>
                    <Text style={styles.backButton}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>All Classes</Text>
                <View style={styles.placeholder} />
            </View>
            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
                {classes.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No classes found</Text>
                    </View>
                ) : (
                    <View style={styles.listContainer}>
                        {classes.map((classItem) => (
                            <TouchableOpacity
                                key={classItem.id}
                                style={styles.classCard}
                                onPress={() => handleClassPress(classItem)}>
                                <View style={styles.cardContent}>
                                    <Text style={styles.cardName}>{classItem.name}</Text>
                                    <Text style={styles.cardEmail}>Code: {classItem.code}</Text>
                                    <Text style={styles.cardEmail}>
                                        Students: {classItem.studentIds.length}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );

    return (
        <View style={styles.container}>
            {viewMode === 'initial' && renderInitialView()}
            {viewMode === 'students' && renderStudentsView()}
            {viewMode === 'instructors' && renderInstructorsView()}
            {viewMode === 'classes' && renderClassesView()}

            {/* Delete Class Modal */}
            <Modal
                visible={showDeleteClassModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowDeleteClassModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Delete Class</Text>
                        {selectedClass && (
                            <>
                                <Text style={styles.modalSubtitle}>{selectedClass.name}</Text>
                                <Text style={styles.modalText}>
                                    Code: {selectedClass.code}
                                    {'\n'}
                                    Students: {selectedClass.studentIds.length}
                                </Text>
                                <Text style={styles.modalQuestion}>
                                    What would you like to do?
                                </Text>
                                <View style={styles.modalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalButton, styles.modalButtonCancel]}
                                        onPress={() => {
                                            setShowDeleteClassModal(false);
                                            setSelectedClass(null);
                                        }}>
                                        <Text style={styles.modalButtonCancelText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalButton, styles.modalButtonPrimary]}
                                        onPress={() => handleDeleteClass(false)}>
                                        <Text style={styles.modalButtonPrimaryText}>
                                            Delete Class Only
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalButton, styles.modalButtonDanger]}
                                        onPress={() => handleDeleteClass(true)}>
                                        <Text style={styles.modalButtonDangerText}>
                                            Delete Class & Students
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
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
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 16,
        backgroundColor: Prep1stColors.purple,
    },
    backButton: {
        fontSize: 16,
        color: Prep1stColors.white,
        fontWeight: '600',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: Prep1stColors.white,
        flex: 1,
        textAlign: 'center',
    },
    placeholder: {
        width: 60,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    initialContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    initialTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: Prep1stColors.white,
        marginBottom: 12,
        textAlign: 'center',
    },
    initialSubtitle: {
        fontSize: 16,
        color: Prep1stColors.white,
        opacity: 0.9,
        marginBottom: 48,
        textAlign: 'center',
    },
    primaryButton: {
        backgroundColor: Prep1stColors.gold,
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        width: '100%',
        maxWidth: 300,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    primaryButtonText: {
        color: Prep1stColors.white,
        fontSize: 18,
        fontWeight: '700',
    },
    secondaryButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        width: '100%',
        maxWidth: 300,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    secondaryButtonText: {
        color: Prep1stColors.white,
        fontSize: 18,
        fontWeight: '600',
    },
    bottomLogoutContainer: {
        padding: 24,
        alignItems: 'center',
    },
    bottomLogoutButton: {
        padding: 12,
        paddingHorizontal: 24,
    },
    bottomLogoutText: {
        color: Prep1stColors.white,
        fontSize: 16,
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 18,
        color: Prep1stColors.white,
        opacity: 0.7,
    },
    listContainer: {
        gap: 16,
    },
    card: {
        backgroundColor: Prep1stColors.gold,
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    classCard: {
        backgroundColor: Prep1stColors.gold,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    cardContent: {
        flex: 1,
    },
    cardName: {
        fontSize: 18,
        fontWeight: '700',
        color: Prep1stColors.white,
        marginBottom: 4,
    },
    cardEmail: {
        fontSize: 14,
        color: Prep1stColors.white,
        opacity: 0.9,
    },
    deleteButton: {
        backgroundColor: '#DC3545',
        borderRadius: 8,
        padding: 10,
        paddingHorizontal: 16,
    },
    deleteButtonText: {
        color: Prep1stColors.white,
        fontSize: 14,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        backgroundColor: Prep1stColors.purple,
        borderRadius: 16,
        padding: 24,
        width: '100%',
        maxWidth: 400,
        borderWidth: 2,
        borderColor: Prep1stColors.gold,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: Prep1stColors.white,
        marginBottom: 8,
        textAlign: 'center',
    },
    modalSubtitle: {
        fontSize: 18,
        color: Prep1stColors.white,
        marginBottom: 12,
        textAlign: 'center',
        fontWeight: '600',
    },
    modalText: {
        fontSize: 14,
        color: Prep1stColors.white,
        opacity: 0.9,
        marginBottom: 24,
        textAlign: 'center',
    },
    modalQuestion: {
        fontSize: 16,
        color: Prep1stColors.white,
        marginBottom: 16,
        textAlign: 'center',
        fontWeight: '600',
    },
    modalButtons: {
        gap: 12,
    },
    modalButton: {
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
    },
    modalButtonCancel: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    modalButtonPrimary: {
        backgroundColor: Prep1stColors.gold,
    },
    modalButtonDanger: {
        backgroundColor: '#DC3545',
    },
    modalButtonCancelText: {
        color: Prep1stColors.white,
        fontSize: 16,
        fontWeight: '600',
    },
    modalButtonPrimaryText: {
        color: Prep1stColors.white,
        fontSize: 16,
        fontWeight: '700',
    },
    modalButtonDangerText: {
        color: Prep1stColors.white,
        fontSize: 16,
        fontWeight: '700',
    },
});

