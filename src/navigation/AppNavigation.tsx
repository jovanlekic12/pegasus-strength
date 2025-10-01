"use client";

import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { ClientDetailScreen } from "../screens/trainer/ClientDetailScreen";
import { CreateTrainingScreen } from "../screens/trainer/CreateTrainingScreen";
import { TrainerClientsScreen } from "../screens/trainer/TrainerClientsScreen";
import { TrainerHomeScreen } from "../screens/trainer/TrainerHomeScreen";

import { ClientCalendarScreen } from "../screens/client/ClientCalendarScreen";
import { ClientHomeScreen } from "../screens/client/ClientHomeScreen";

import { useAuth } from "../context/AuthContext";
import { WorkoutDetailScreen } from "../screens/client/WorkoutDetailScreen";
import { WorkoutSessionScreen } from "../screens/client/WorkoutSessionScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { colors } from "../theme/colors";

// ------------------ Stack Param Lists ------------------

type TrainerStackParamList = {
  TrainerTabs: undefined;
  ClientDetail: { clientId: string };
  CreateTraining: { clientId: string };
};

type ClientStackParamList = {
  ClientTabs: undefined;
  WorkoutSession: { calendarId: string; trainingId: string };
  WorkoutDetail: { calendarId: string };
};

// ------------------ Navigators ------------------

const TrainerStack = createNativeStackNavigator<TrainerStackParamList>();
const ClientStack = createNativeStackNavigator<ClientStackParamList>();
const Tab = createBottomTabNavigator();

// ------------------ Tabs ------------------

const TrainerTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.text.secondary,
      tabBarStyle: { borderTopColor: colors.border },
    }}
  >
    <Tab.Screen
      name="Home"
      component={TrainerHomeScreen}
      options={{
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="home-outline" size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Clients"
      component={TrainerClientsScreen}
      options={{
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="people-outline" size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="person-outline" size={size} color={color} />
        ),
      }}
    />
  </Tab.Navigator>
);

const ClientTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.text.secondary,
      tabBarStyle: { borderTopColor: colors.border },
    }}
  >
    <Tab.Screen
      name="Home"
      component={ClientHomeScreen}
      options={{
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="home-outline" size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Calendar"
      component={ClientCalendarScreen}
      options={{
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="calendar-outline" size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="person-outline" size={size} color={color} />
        ),
      }}
    />
  </Tab.Navigator>
);

// ------------------ Stack Screens ------------------

const TrainerStackScreen = () => (
  <TrainerStack.Navigator screenOptions={{ headerShown: false }}>
    <TrainerStack.Screen name="TrainerTabs" component={TrainerTabs} />
    <TrainerStack.Screen name="ClientDetail" component={ClientDetailScreen} />
    <TrainerStack.Screen
      name="CreateTraining"
      component={CreateTrainingScreen}
    />
  </TrainerStack.Navigator>
);

const ClientStackScreen = () => (
  <ClientStack.Navigator screenOptions={{ headerShown: false }}>
    <ClientStack.Screen name="ClientTabs" component={ClientTabs} />
    <ClientStack.Screen
      name="WorkoutSession"
      component={WorkoutSessionScreen}
    />
    <ClientStack.Screen name="WorkoutDetail" component={WorkoutDetailScreen} />
  </ClientStack.Navigator>
);

// ------------------ App Navigator ------------------

export const AppNavigator = () => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? (
        <LoginScreen />
      ) : profile?.role === "trainer" ? (
        <TrainerStackScreen />
      ) : (
        <ClientStackScreen />
      )}
    </NavigationContainer>
  );
};

// ------------------ Styles ------------------

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background.primary,
  },
});
