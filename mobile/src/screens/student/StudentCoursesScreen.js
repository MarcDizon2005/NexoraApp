import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Button } from 'react-native-paper';
import { courseService } from '../../services';
import { useState, useEffect } from 'react';

const StudentCoursesScreen = ({ navigation }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await courseService.getStudentCourses();
      setCourses(response);
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Courses</Text>
        <Text style={styles.subtitle}>
          {courses.length} course{courses.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.courseList}>
        {courses.map((course) => (
          <TouchableOpacity
            key={course.id}
            style={styles.courseItem}
            onPress={() =>
              navigation.navigate('CourseDetails', { courseId: course.id })
            }
          >
            <View style={styles.courseContent}>
              <Text style={styles.courseName}>{course.name}</Text>
              <Text style={styles.courseInstructor}>{course.instructor}</Text>
              <View style={styles.courseFooter}>
                <Text style={styles.courseStudents}>
                  {course.studentCount || 0} students
                </Text>
                <Text style={styles.courseProgress}>
                  {course.progress || 0}% complete
                </Text>
              </View>
            </View>
          </TouchableOpacity>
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  courseList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  courseItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  courseContent: {
    gap: 8,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  courseInstructor: {
    fontSize: 14,
    color: '#6b7280',
  },
  courseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  courseStudents: {
    fontSize: 12,
    color: '#9ca3af',
  },
  courseProgress: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
  },
});

export default StudentCoursesScreen;
