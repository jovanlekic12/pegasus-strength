import { supabase } from "./supabase"

export const uploadWorkoutVideo = async (userId: string, calendarId: string, videoUri: string) => {
  try {
    // Get file extension from URI
    const fileExt = videoUri.split(".").pop()
    const fileName = `${userId}/${calendarId}_${Date.now()}.${fileExt}`

    // Convert URI to blob for upload
    const response = await fetch(videoUri)
    const blob = await response.blob()

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage.from("workout-videos").upload(fileName, blob, {
      contentType: `video/${fileExt}`,
      upsert: false,
    })

    if (error) throw error

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("workout-videos").getPublicUrl(fileName)

    return publicUrl
  } catch (error) {
    console.error("Error uploading workout video:", error)
    throw error
  }
}

export const uploadExerciseVideo = async (exerciseId: string, videoUri: string) => {
  try {
    const fileExt = videoUri.split(".").pop()
    const fileName = `${exerciseId}_${Date.now()}.${fileExt}`

    const response = await fetch(videoUri)
    const blob = await response.blob()

    const { data, error } = await supabase.storage.from("exercise-videos").upload(fileName, blob, {
      contentType: `video/${fileExt}`,
      upsert: false,
    })

    if (error) throw error

    const {
      data: { publicUrl },
    } = supabase.storage.from("exercise-videos").getPublicUrl(fileName)

    return publicUrl
  } catch (error) {
    console.error("Error uploading exercise video:", error)
    throw error
  }
}

export const deleteVideo = async (bucket: string, filePath: string) => {
  try {
    const { error } = await supabase.storage.from(bucket).remove([filePath])
    if (error) throw error
  } catch (error) {
    console.error("Error deleting video:", error)
    throw error
  }
}
