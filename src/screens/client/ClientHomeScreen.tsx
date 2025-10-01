"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import { colors } from "../../theme/colors";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "@/src/context/AuthContext";

interface TodayWorkout {
  id: string;
  training_id: string;
  training_name: string;
  status: "planned" | "completed";
  exercise_count: number;
}

interface Stats {
  totalWorkouts: number;
  completedThisWeek: number;
  currentStreak: number;
}

export const ClientHomeScreen = () => {
  const { profile } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const [todayWorkout, setTodayWorkout] = useState<TodayWorkout | null>(null);
  const [stats, setStats] = useState<Stats>({
    totalWorkouts: 0,
    completedThisWeek: 0,
    currentStreak: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];

      // Fetch today's workout
      const { data: todayData, error: todayError } = await supabase
        .from("calendar")
        .select(
          `
          id,
          training_id,
          status,
          trainings (
            name,
            training_exercises (count)
          )
        `
        )
        .eq("client_id", profile?.id)
        .eq("date", today)
        .single();

      if (todayError && todayError.code !== "PGRST116") throw todayError;

      if (todayData) {
        setTodayWorkout({
          id: todayData.id,
          training_id: todayData.training_id,
          training_name: (todayData.trainings as any)?.name || "Workout",
          status: todayData.status,
          exercise_count:
            (todayData.trainings as any)?.training_exercises?.[0]?.count || 0,
        });
      }

      // Fetch total workouts
      const { count: totalCount, error: totalError } = await supabase
        .from("calendar")
        .select("*", { count: "exact", head: true })
        .eq("client_id", profile?.id);

      if (totalError) throw totalError;

      // Fetch completed this week
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const { count: weekCount, error: weekError } = await supabase
        .from("calendar")
        .select("*", { count: "exact", head: true })
        .eq("client_id", profile?.id)
        .eq("status", "completed")
        .gte("date", weekAgo.toISOString().split("T")[0]);

      if (weekError) throw weekError;

      setStats({
        totalWorkouts: totalCount || 0,
        completedThisWeek: weekCount || 0,
        currentStreak: 0, // TODO: Calculate streak
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartWorkout = () => {
    if (todayWorkout) {
      navigation.navigate("WorkoutSession", {
        calendarId: todayWorkout.id,
        trainingId: todayWorkout.training_id,
      });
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello,</Text>
        <Text style={styles.name}>{profile?.username}</Text>
      </View>

      {todayWorkout ? (
        <View style={styles.todayCard}>
          <View style={styles.todayHeader}>
            <Ionicons name="today" size={24} color={colors.primary} />
            <Text style={styles.todayTitle}>Today's Workout</Text>
          </View>
          <Text style={styles.workoutName}>{todayWorkout.training_name}</Text>
          <Text style={styles.workoutMeta}>
            {todayWorkout.exercise_count} exercises
          </Text>
          {todayWorkout.status === "planned" ? (
            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStartWorkout}
            >
              <Text style={styles.startButtonText}>Start Workout</Text>
              <Ionicons
                name="arrow-forward"
                size={20}
                color={colors.secondary}
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.completedBadge}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.success}
              />
              <Text style={styles.completedText}>Completed</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.noWorkoutCard}>
          <Ionicons
            name="calendar-outline"
            size={48}
            color={colors.text.secondary}
          />
          <Text style={styles.noWorkoutText}>
            No workout scheduled for today
          </Text>
          <Text style={styles.noWorkoutSubtext}>
            Check your calendar for upcoming workouts
          </Text>
        </View>
      )}

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="barbell" size={28} color={colors.primary} />
          <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
          <Text style={styles.statLabel}>Total Workouts</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="calendar" size={28} color={colors.primary} />
          <Text style={styles.statValue}>{stats.completedThisWeek}</Text>
          <Text style={styles.statLabel}>This Week</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="flame" size={28} color={colors.primary} />
          <Text style={styles.statValue}>{stats.currentStreak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate("Calendar")}
        >
          <View style={styles.actionIcon}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color={colors.primary}
            />
          </View>
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>View Calendar</Text>
            <Text style={styles.actionSubtitle}>
              See all scheduled workouts
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.text.secondary}
          />
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  greeting: {
    fontSize: 16,
    color: colors.primaryLight,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.secondary,
    marginTop: 4,
  },
  todayCard: {
    margin: 16,
    backgroundColor: colors.secondary,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  todayHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  todayTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
    textTransform: "uppercase",
  },
  workoutName: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 4,
  },
  workoutMeta: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 16,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.secondary,
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  completedText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.success,
  },
  noWorkoutCard: {
    margin: 16,
    backgroundColor: colors.secondary,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noWorkoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
  noWorkoutSubtext: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: "center",
  },
  statsContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text.primary,
  },
  statLabel: {
    fontSize: 11,
    color: colors.text.secondary,
    textAlign: "center",
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  actionInfo: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
  actionSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
});
