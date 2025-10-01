"use client";

import { useAuth } from "@/src/context/AuthContext";
import { uploadWorkoutVideo } from "@/src/lib/storage";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Button } from "../../components/Button";
import { VideoPicker } from "../../components/VideoPicker";
import { VideoPlayer } from "../../components/VideoPlayer";
import { supabase } from "../../lib/supabase";
import { colors } from "../../theme/colors";

type RootStackParamList = {
  WorkoutSession: { calendarId: string; trainingId: string };
  Home: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutSession">;

interface Exercise {
  id: string;
  exercise_id: string;
  name: string;
  description: string | null;
  video_url: string;
  sets: number;
  reps: number;
  order_index: number;
}

interface ExerciseLog {
  exercise_id: string;
  sets_completed: number;
  weights: string[];
}

export function WorkoutSessionScreen({ route, navigation }: Props) {
  const { calendarId, trainingId } = route.params;
  const { profile } = useAuth();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [exerciseLogs, setExerciseLogs] = useState<Record<string, ExerciseLog>>(
    {}
  );
  const [comments, setComments] = useState("");
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [selectedExerciseVideo, setSelectedExerciseVideo] = useState<
    string | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchWorkoutExercises();
  }, []);

  const fetchWorkoutExercises = async () => {
    try {
      const { data, error } = await supabase
        .from("training_exercises")
        .select(
          `
          id,
          exercise_id,
          sets,
          reps,
          order_index,
          exercises (
            name,
            description,
            video_url
          )
        `
        )
        .eq("training_id", trainingId)
        .order("order_index");

      if (error) throw error;

      const formattedExercises: Exercise[] =
        data?.map((te: any) => ({
          id: te.id,
          exercise_id: te.exercise_id,
          name: te.exercises.name,
          description: te.exercises.description,
          video_url: te.exercises.video_url,
          sets: te.sets,
          reps: te.reps,
          order_index: te.order_index,
        })) || [];

      setExercises(formattedExercises);

      const initialLogs: Record<string, ExerciseLog> = {};
      formattedExercises.forEach((ex) => {
        initialLogs[ex.exercise_id] = {
          exercise_id: ex.exercise_id,
          sets_completed: ex.sets,
          weights: Array(ex.sets).fill(""),
        };
      });
      setExerciseLogs(initialLogs);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      Alert.alert("Error", "Failed to load workout exercises");
    } finally {
      setLoading(false);
    }
  };

  const updateWeight = (
    exerciseId: string,
    setIndex: number,
    weight: string
  ) => {
    setExerciseLogs((prev) => {
      const updated = { ...prev };
      updated[exerciseId].weights[setIndex] = weight;
      return updated;
    });
  };

  const handleViewExerciseVideo = (videoUrl: string) => {
    setSelectedExerciseVideo(videoUrl);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      let videoUrl = null;
      if (videoUri && profile?.id) {
        videoUrl = await uploadWorkoutVideo(profile.id, calendarId, videoUri);
      }

      const { error: calendarError } = await supabase
        .from("calendar")
        .update({ status: "completed" })
        .eq("id", calendarId);

      if (calendarError) throw calendarError;

      const { error: feedbackError } = await supabase.from("feedback").insert({
        calendar_id: calendarId,
        weight_used: exerciseLogs,
        video_url: videoUrl,
        comments: comments || null,
      });

      if (feedbackError) throw feedbackError;

      Alert.alert("Success", "Workout completed successfully!", [
        {
          text: "OK",
          onPress: () => navigation.navigate("Home"),
        },
      ]);
    } catch (error) {
      console.error("Error submitting workout:", error);
      Alert.alert("Error", "Failed to submit workout");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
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
        <Text style={styles.headerTitle}>Workout Session</Text>
      </View>

      <ScrollView style={styles.content}>
        {exercises.map((exercise, index) => (
          <View key={exercise.id} style={styles.exerciseCard}>
            <View style={styles.exerciseHeader}>
              <View style={styles.exerciseNumber}>
                <Text style={styles.exerciseNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <Text style={styles.exerciseMeta}>
                  {exercise.sets} sets × {exercise.reps} reps
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => handleViewExerciseVideo(exercise.video_url)}
              >
                <Ionicons
                  name="play-circle-outline"
                  size={32}
                  color={colors.primary}
                />
              </TouchableOpacity>
            </View>

            {exercise.description && (
              <Text style={styles.exerciseDescription}>
                {exercise.description}
              </Text>
            )}

            <View style={styles.setsContainer}>
              <Text style={styles.setsTitle}>Log Your Sets</Text>
              {Array.from({ length: exercise.sets }).map((_, setIndex) => (
                <View key={setIndex} style={styles.setRow}>
                  <Text style={styles.setLabel}>Set {setIndex + 1}</Text>
                  <TextInput
                    style={styles.weightInput}
                    placeholder="Weight (kg)"
                    keyboardType="decimal-pad"
                    value={
                      exerciseLogs[exercise.exercise_id]?.weights[setIndex] ||
                      ""
                    }
                    onChangeText={(value) =>
                      updateWeight(exercise.exercise_id, setIndex, value)
                    }
                  />
                  <Text style={styles.repsText}>× {exercise.reps} reps</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.videoSection}>
          <VideoPicker
            onVideoPicked={setVideoUri}
            label="Upload Workout Video (Optional)"
          />
        </View>

        <View style={styles.commentsSection}>
          <Text style={styles.commentsLabel}>Additional Comments</Text>
          <TextInput
            style={styles.commentsInput}
            placeholder="How did the workout feel? Any notes..."
            multiline
            numberOfLines={4}
            value={comments}
            onChangeText={setComments}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Complete Workout"
          onPress={handleSubmit}
          loading={submitting}
        />
      </View>

      {selectedExerciseVideo && (
        <View style={styles.videoModal}>
          <View style={styles.videoModalContent}>
            <View style={styles.videoModalHeader}>
              <Text style={styles.videoModalTitle}>Exercise Demonstration</Text>
              <TouchableOpacity onPress={() => setSelectedExerciseVideo(null)}>
                <Ionicons name="close" size={28} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <VideoPlayer
              uri={selectedExerciseVideo}
              style={styles.videoPlayer}
            />
          </View>
        </View>
      )}
    </View>
  );
}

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
  exerciseCard: {
    backgroundColor: colors.secondary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  exerciseNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  exerciseNumberText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary,
  },
  exerciseInfo: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text.primary,
  },
  exerciseMeta: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  exerciseDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  setsContainer: {
    gap: 8,
  },
  setsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text.primary,
    marginBottom: 4,
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  setLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text.primary,
    width: 50,
  },
  weightInput: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  repsText: {
    fontSize: 14,
    color: colors.text.secondary,
    width: 80,
  },
  videoSection: {
    marginBottom: 16,
  },
  commentsSection: {
    marginBottom: 16,
  },
  commentsLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
    marginBottom: 8,
  },
  commentsInput: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 100,
  },
  footer: {
    padding: 16,
    backgroundColor: colors.secondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  videoModal: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    padding: 16,
  },
  videoModalContent: {
    backgroundColor: colors.secondary,
    borderRadius: 16,
    overflow: "hidden",
  },
  videoModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  videoModalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text.primary,
  },
  videoPlayer: {
    width: "100%",
    height: 300,
  },
});
