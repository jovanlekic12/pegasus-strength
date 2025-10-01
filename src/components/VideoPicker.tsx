"use client"

import type React from "react"
import { useState } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native"
import * as ImagePicker from "expo-image-picker"
import { Ionicons } from "@expo/vector-icons"
import { colors } from "../theme/colors"

interface VideoPickerProps {
  onVideoPicked: (uri: string) => void
  label?: string
}

export const VideoPicker: React.FC<VideoPickerProps> = ({ onVideoPicked, label = "Upload Video" }) => {
  const [videoUri, setVideoUri] = useState<string | null>(null)

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please grant camera roll permissions to upload videos")
      return false
    }
    return true
  }

  const pickVideo = async () => {
    const hasPermission = await requestPermissions()
    if (!hasPermission) return

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.8,
        videoMaxDuration: 120, // 2 minutes max
      })

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri
        setVideoUri(uri)
        onVideoPicked(uri)
      }
    } catch (error) {
      console.error("Error picking video:", error)
      Alert.alert("Error", "Failed to pick video")
    }
  }

  const recordVideo = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please grant camera permissions to record videos")
      return
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.8,
        videoMaxDuration: 120,
      })

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri
        setVideoUri(uri)
        onVideoPicked(uri)
      }
    } catch (error) {
      console.error("Error recording video:", error)
      Alert.alert("Error", "Failed to record video")
    }
  }

  const showOptions = () => {
    Alert.alert("Upload Video", "Choose an option", [
      { text: "Record Video", onPress: recordVideo },
      { text: "Choose from Library", onPress: pickVideo },
      { text: "Cancel", style: "cancel" },
    ])
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      {videoUri ? (
        <View style={styles.videoPreview}>
          <Ionicons name="videocam" size={32} color={colors.primary} />
          <Text style={styles.videoText}>Video selected</Text>
          <TouchableOpacity onPress={showOptions}>
            <Text style={styles.changeText}>Change</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.uploadButton} onPress={showOptions}>
          <Ionicons name="cloud-upload-outline" size={32} color={colors.primary} />
          <Text style={styles.uploadText}>Tap to upload video</Text>
          <Text style={styles.uploadSubtext}>Record or choose from library</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
  uploadButton: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: "dashed",
  },
  uploadText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  uploadSubtext: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  videoPreview: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  videoText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
  changeText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
  },
})
