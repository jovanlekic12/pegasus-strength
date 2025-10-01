"use client";

import { useAuth } from "@/src/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { supabase } from "../../lib/supabase";
import { colors } from "../../theme/colors";
interface WorkoutDay {
  id: string;
  date: string;
  training_id: string;
  training_name: string;
  status: "planned" | "completed";
  exercise_count: number;
}

export const ClientCalendarScreen = () => {
  const { profile } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const [workouts, setWorkouts] = useState<WorkoutDay[]>([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const fetchWorkouts = async () => {
    try {
      const { data, error } = await supabase
        .from("calendar")
        .select(
          `
          id,
          date,
          training_id,
          status,
          trainings (
            name,
            training_exercises (count)
          )
        `
        )
        .eq("client_id", profile?.id)
        .order("date", { ascending: true });

      if (error) throw error;

      const formattedWorkouts: WorkoutDay[] =
        data?.map((w: any) => ({
          id: w.id,
          date: w.date,
          training_id: w.training_id,
          training_name: w.trainings?.name || "Workout",
          status: w.status,
          exercise_count: w.trainings?.training_exercises?.[0]?.count || 0,
        })) || [];

      setWorkouts(formattedWorkouts);
    } catch (error) {
      console.error("Error fetching workouts:", error);
    } finally {
      setLoading(false);
    }
  };

  const markedDates = workouts.reduce((acc, workout) => {
    acc[workout.date] = {
      marked: true,
      dotColor:
        workout.status === "completed" ? colors.success : colors.primary,
      selected: workout.date === selectedDate,
      selectedColor: colors.primary,
    };
    return acc;
  }, {} as Record<string, any>);

  const selectedWorkouts = workouts.filter((w) => w.date === selectedDate);

  const handleWorkoutPress = (workout: WorkoutDay) => {
    if (workout.status === "planned") {
      navigation.navigate("WorkoutSession", {
        calendarId: workout.id,
        trainingId: workout.training_id,
      });
    } else {
      navigation.navigate("WorkoutDetail", { calendarId: workout.id });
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
        <Text style={styles.title}>Workout Calendar</Text>
      </View>

      <Calendar
        current={selectedDate}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
          backgroundColor: colors.background.primary,
          calendarBackground: colors.background.primary,
          textSectionTitleColor: colors.text.secondary,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: colors.secondary,
          todayTextColor: colors.primary,
          dayTextColor: colors.text.primary,
          textDisabledColor: colors.text.secondary,
          dotColor: colors.primary,
          selectedDotColor: colors.secondary,
          arrowColor: colors.primary,
          monthTextColor: colors.text.primary,
          textMonthFontWeight: "bold",
        }}
      />

      <ScrollView style={styles.workoutsContainer}>
        <Text style={styles.dateTitle}>
          {new Date(selectedDate).toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </Text>

        {selectedWorkouts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="calendar-outline"
              size={48}
              color={colors.text.secondary}
            />
            <Text style={styles.emptyText}>No workouts scheduled</Text>
          </View>
        ) : (
          selectedWorkouts.map((workout) => (
            <TouchableOpacity
              key={workout.id}
              style={styles.workoutCard}
              onPress={() => handleWorkoutPress(workout)}
            >
              <View
                style={[
                  styles.workoutStatus,
                  {
                    backgroundColor:
                      workout.status === "completed"
                        ? colors.success
                        : colors.primary,
                  },
                ]}
              />
              <View style={styles.workoutContent}>
                <View style={styles.workoutHeader}>
                  <Text style={styles.workoutName}>
                    {workout.training_name}
                  </Text>
                  {workout.status === "completed" && (
                    <View style={styles.completedBadge}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={colors.success}
                      />
                    </View>
                  )}
                </View>
                <Text style={styles.workoutMeta}>
                  {workout.exercise_count} exercises
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.text.secondary}
              />
            </TouchableOpacity>
          ))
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
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: colors.primary,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.secondary,
  },
  workoutsContainer: {
    flex: 1,
    padding: 16,
  },
  dateTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  workoutCard: {
    flexDirection: "row",
    alignItems: "center",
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
  workoutStatus: {
    width: 4,
    height: 48,
    borderRadius: 2,
    marginRight: 12,
  },
  workoutContent: {
    flex: 1,
    gap: 4,
  },
  workoutHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
  completedBadge: {
    width: 20,
    height: 20,
  },
  workoutMeta: {
    fontSize: 14,
    color: colors.text.secondary,
  },
});
