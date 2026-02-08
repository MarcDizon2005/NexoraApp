import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { Card } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

const StudentDashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [courses] = useState([
    {
      id: 1,
      name: 'Introduction to Web Development',
      instructor: 'Dr. Smith',
      progress: 75,
      description: 'Learn HTML, CSS, and JavaScript basics',
    },
    {
      id: 2,
      name: 'Advanced React',
      instructor: 'Prof. Johnson',
      progress: 60,
      description: 'Master React hooks, context, and performance',
    },
    {
      id: 3,
      name: 'Database Design',
      instructor: 'Dr. Williams',
      progress: 45,
      description: 'Learn SQL, indexing, and optimization',
    },
    {
      id: 4,
      name: 'Mobile App Development',
      instructor: 'Prof. Brown',
      progress: 55,
      description: 'Build native mobile apps with React Native',
    },
    {
      id: 5,
      name: 'Cloud Computing',
      instructor: 'Dr. Davis',
      progress: 30,
      description: 'Deploy applications to AWS and Google Cloud',
    },
  ]);

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <Card style={styles.headerCard}>
        <Card.Content style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.userName}>
                {user?.firstName} {user?.lastName}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('Profile')}
              style={styles.profileButton}
            >
              <MaterialCommunityIcons
                name="account-circle"
                size={40}
                color="#3b82f6"
              />
            </TouchableOpacity>
          </View>
        </Card.Content>
      </Card>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialCommunityIcons
              name="book"
              size={24}
              color="#3b82f6"
            />
            <Text style={styles.statNumber}>{courses.length}</Text>
            <Text style={styles.statLabel}>Courses</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialCommunityIcons
              name="calendar-today"
              size={24}
              color="#8b5cf6"
            />
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>Assignments</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={24}
              color="#ec4899"
            />
            <Text style={styles.statNumber}>2</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </Card.Content>
        </Card>
      </View>

      {/* Courses Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Courses</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Courses')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {courses.slice(0, 3).map((course) => (
          <Card
            key={course.id}
            style={styles.courseCard}
            onPress={() =>
              navigation.navigate('CourseDetails', { courseId: course.id })
            }
          >
            <Card.Content>
              <Text style={styles.courseTitle}>{course.name}</Text>
              <Text style={styles.courseTeacher}>{course.instructor}</Text>
              <View style={styles.courseFooter}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${course.progress || 0}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>
                  {course.progress || 0}%
                </Text>
              </View>
            </Card.Content>
          </Card>
        ))}
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  headerCard: {
    margin: 16,
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
    borderWidth: 1,
  },
  headerContent: {
    paddingVertical: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    color: '#6b7280',
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  profileButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    elevation: 2,
    borderRadius: 8,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  seeAll: {
    color: '#3b82f6',
    fontWeight: '500',
  },
  courseCard: {
    marginBottom: 12,
    backgroundColor: '#fff',
    elevation: 2,
    borderRadius: 8,
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  courseTeacher: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  courseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    width: 30,
  },

});

export default StudentDashboardScreen;
