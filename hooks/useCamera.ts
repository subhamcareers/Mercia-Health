import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { supabase } from '../supabase'; // ACTIVATED: Supabase client

const apiKey = process.env.EXPO_PUBLIC_API_KEY; // Keep your Gemini key here for now

export function useCamera() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<string | null>(null); // Controls our new animated UI
  const [extractedData, setExtractedData] = useState<any>(null); // Holds the final medicine data

  // 1. The Camera Function
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true, 
    });

    if (!result.canceled && result.assets[0].base64) {
      setImageUri(result.assets[0].uri);
      await processPrescription(result.assets[0].base64);
    }
  };

  // 2. NEW: The Gallery Function
  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert("We need gallery permissions to upload photos!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImageUri(result.assets[0].uri);
      await processPrescription(result.assets[0].base64);
    }
  };
  
  // 3. The AI Processing Engine
  const processPrescription = async (base64Image: string) => {
    setLoadingStep("🧠 AI is analyzing the prescription...");
    setExtractedData(null);
    
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: "Extract the medicine name and dosage from this image. Return ONLY a valid JSON object like this: {\"medicine\": \"name\", \"dosage\": \"amount\"}. Do not include markdown formatting or backticks." },
                { inline_data: { mime_type: "image/jpeg", data: base64Image } }
              ]
            }]
          }),
        }
      );
      
      const result = await response.json();
      const rawText = result.candidates[0].content.parts[0].text;
      
      // Clean up the text in case Gemini adds markdown block quotes
      const cleanJsonStr = rawText.replace(/```json|```/g, '').trim();
      const aiData = JSON.parse(cleanJsonStr);
      
      setLoadingStep("💾 Saving to secure database...");
      
      // ==========================================
      // LIVE SUPABASE SAVE LOGIC
      // ==========================================
      const { data, error } = await supabase
        .from('medications')
        .insert([{ 
           name: aiData.medicine, 
           dosage: aiData.dosage 
        }]);

      if (error) {
        console.error("Supabase Error:", error);
        throw error; // If Supabase fails, this kicks it down to the catch block below
      }
      
      // Success!
      setExtractedData(aiData);
      setLoadingStep(null);

    } catch (error) {
      console.error("AI/DB Error:", error);
      setLoadingStep("❌ Failed to read or save prescription.");
      setTimeout(() => setLoadingStep(null), 3000);
    }
  };

  return { imageUri, takePhoto, pickFromGallery, loadingStep, extractedData };
}