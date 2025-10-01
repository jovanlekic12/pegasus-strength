"use client";

import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { VideoPlayer } from "../../components/VideoPlayer";
import { supabase } from "../../lib/supabase";
import { colors } from "../../theme/colors";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";

type RootStackParamList = {
  WorkoutDetail: { calendarId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetail">;

interface WorkoutDetail {
  date: string;
  training_name: string;
  status: string;
  feedback: {
    weight_used: any;
    video_url: string | null;
    comments: string | null;
  } | null;
}

export const WorkoutDetailScreen: React.FC<Props> = ({
  route,
  navigation,
}: Props) => {
  const { calendarId } = route.params;
  const [workout, setWorkout] = useState<WorkoutDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkoutDetail();
  }, []);

  const fetchWorkoutDetail = async () => {
    try {
      const { data, error } = await supabase
        .from("calendar")
        .select(
          `
          date,
          status,
          trainings (name),
          feedback (weight_used, video_url, comments)
        `
        )
        .eq("id", calendarId)
        .single();

      if (error) throw error;

      setWorkout({
        date: data.date,
        training_name: (data.trainings as any)?.name || "Workout",
        status: data.status,
        feedback: (data.feedback as any)?.[0] || null,
      });
    } catch (error) {
      console.error("Error fetching workout detail:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!workout) {
    return (
      <View style={styles.container}>
        <Text>Workout not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workout Details</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoCard}>
          <Text style={styles.workoutName}>{workout.training_name}</Text>
          <Text style={styles.workoutDate}>
            {new Date(workout.date).toLocaleDateString()}
          </Text>
          <View style={styles.statusBadge}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={colors.success}
            />
            <Text style={styles.statusText}>Completed</Text>
          </View>
        </View>

        {workout.feedback?.video_url && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Workout Video</Text>
            <VideoPlayer
              uri={workout.feedback.video_url}
              style={styles.video}
            />
          </View>
        )}

        {workout.feedback?.comments && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Comments</Text>
            <View style={styles.commentsCard}>
              <Text style={styles.commentsText}>
                {workout.feedback.comments}
              </Text>
            </View>
          </View>
        )}

        {workout.feedback?.weight_used && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Exercise Log</Text>
            {Object.entries(workout.feedback.weight_used).map(
              ([exerciseId, log]: [string, any]) => (
                <View key={exerciseId} style={styles.exerciseLogCard}>
                  <Text style={styles.exerciseLogTitle}>Exercise</Text>
                  <View style={styles.weightsContainer}>
                    {log.weights.map((weight: string, index: number) => (
                      <View key={index} style={styles.weightItem}>
                        <Text style={styles.weightLabel}>Set {index + 1}</Text>
                        <Text style={styles.weightValue}>
                          {weight || "-"} kg
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.secondary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoCard: {
    backgroundColor: colors.secondary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  workoutName: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 4,
  },
  workoutDate: {
    fontSize: 16,
    color: colors.text.secondary,
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.success,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 12,
  },
  video: {
    width: "100%",
    height: 250,
  },
  commentsCard: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  commentsText: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 24,
  },
  exerciseLogCard: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  exerciseLogTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
    marginBottom: 12,
  },
  weightsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  weightItem: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    minWidth: 80,
  },
  weightLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  weightValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
});
