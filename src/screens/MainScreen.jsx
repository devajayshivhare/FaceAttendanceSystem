import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  ActivityIndicator,
  PermissionsAndroid,
  Platform
} from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';

const MainScreen = () => {
  const [capturedImage, setCapturedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Request permissions on component mount
  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const cameraPermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera permission for face recognition',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        const locationPermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'App needs location permission for geofencing',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        return cameraPermission === PermissionsAndroid.RESULTS.GRANTED && 
               locationPermission === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    } else {
      // iOS permissions
      const cameraResult = await request(PERMISSIONS.IOS.CAMERA);
      const locationResult = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
      
      return cameraResult === RESULTS.GRANTED && locationResult === RESULTS.GRANTED;
    }
  };

//   const getCurrentLocation = () => {
//     return new Promise((resolve, reject) => {
//       Geolocation.getCurrentPosition(
//         (position) => {
//           const locationData = {
//             latitude: position.coords.latitude,
//             longitude: position.coords.longitude,
//             accuracy: position.coords.accuracy,
//             timestamp: position.timestamp
//           };
//           setLocation(locationData);
//           resolve(locationData);
//         },
//         (error) => {
//           console.log('Location error:', error);
//           reject(error);
//         },
//         {
//           enableHighAccuracy: true,
//           timeout: 15000,
//           maximumAge: 10000,
//         }
//       );
//     });
//   };
const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (position) => {
        const locationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude,
          heading: position.coords.heading,
          speed: position.coords.speed,
          timestamp: position.timestamp
        };
        setLocation(locationData);
        resolve(locationData);
      },
      (error) => {
        console.log('Location error:', error);
        // More detailed error handling
        switch(error.code) {
          case error.TIMEOUT:
            reject(new Error('Location request timed out. Please check your GPS settings.'));
            break;
          case error.POSITION_UNAVAILABLE:
            reject(new Error('Location unavailable. Please enable GPS.'));
            break;
          case error.PERMISSION_DENIED:
            reject(new Error('Location permission denied. Please allow location access.'));
            break;
          default:
            reject(new Error('Unable to get location: ' + error.message));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 30000, // Increased to 30 seconds
        maximumAge: 60000, // Accept locations up to 1 minute old
        distanceFilter: 1 // Update location when device moves 1 meter
      }
    );
  });
};

  const captureImage = async () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 800,
      maxHeight: 800,
    };

    launchCamera(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled camera');
      } else if (response.error) {
        console.log('Camera Error: ', response.error);
        Alert.alert('Error', 'Failed to capture image');
      } else {
        console.log(response, "---")
        const imageUri = response.assets[0].uri;
        setCapturedImage(imageUri);
        console.log('Image captured:', imageUri);
      }
    });
  };

//   const sendToFaceRecognitionAPI = async (imageUri, locationData=null) => {
  const sendToFaceRecognitionAPI = async (imageUri) => {
    setIsProcessing(true);
    
    try {
      // Create FormData
      const formData = new FormData();
      formData.append('user_id', 'ajay003'); // Replace with actual user ID
      formData.append('latitude', '50');
    //   formData.append('latitude', locationData.latitude.toString());
      formData.append('longitude', '60');
      //   formData.append('longitude', locationData.longitude.toString());
      
      // Append image file
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'face_image.jpg',
      });
console.log(formData, "----formdata")
      // Send to your Frappe API
      // const response = await fetch('http://frappe.localhost:8000/api/method/face_auth.match_face', {
      const response = await fetch('http://10.53.99.101:8000/api/method/face_auth.match_face', {
      // const response = await fetch('http://10.66.38.101:8000/api/method/face_auth.match_face', {
        method: 'POST',
        headers: {
        //   'X-API-Key': 'your-api-key-here', // Add your API key
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const result = await response.json();
      console.log(result,"---")
      if (result.message && result.message.matched) {
        Alert.alert(
          'Success', 
          'Face matched successfully!\nCheckin recorded.',
          [{ text: 'OK' }]
        );
        // Clear captured image
        setCapturedImage(null);
      } else {
        const reason = result.message?.reason || result.message?.error || 'Face not matched';
        Alert.alert('Failed', reason);
      }
      
    } catch (error) {
      console.error('API Error:', error);
      Alert.alert('Error', 'Failed to process face recognition');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFaceRecognition = async () => {
    if (!capturedImage) {
      Alert.alert('Error', 'Please capture an image first');
      return;
    }

    setIsLoading(true);
    
    try {
      // Get current location
      const locationData = await getCurrentLocation();
      console.log('Location:', locationData);
      
      // Send to API
    //   await sendToFaceRecognitionAPI(capturedImage, locationData);
      await sendToFaceRecognitionAPI(capturedImage);
      
    } catch (error) {
      console.error('Location Error:', error);
      Alert.alert('Error', 'Unable to get location. Please check location settings.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Face Recognition & Geofencing</Text>
      
      {/* Capture Button */}
      <TouchableOpacity 
        style={styles.captureButton} 
        onPress={captureImage}
        disabled={isLoading || isProcessing}
      >
        <Text style={styles.buttonText}>Capture Face</Text>
      </TouchableOpacity>

      {/* Captured Image Preview */}
      {capturedImage && (
        <View style={styles.imageContainer}>
          <Text style={styles.subtitle}>Captured Image:</Text>
          <Image 
            source={{ uri: capturedImage }} 
            style={styles.capturedImage} 
            resizeMode="contain"
          />
        </View>
      )}

      {/* Location Info */}
      {location && (
        <View style={styles.locationContainer}>
          <Text style={styles.locationText}>
            Location: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
          </Text>
          <Text style={styles.locationText}>
            Accuracy: {location.accuracy?.toFixed(2)} meters
          </Text>
        </View>
      )}

      {/* Process Button */}
      {capturedImage && (
        <TouchableOpacity 
          style={styles.processButton} 
          onPress={handleFaceRecognition}
          disabled={isLoading || isProcessing}
        >
          {isLoading || isProcessing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="white" />
              <Text style={styles.buttonText}>Processing...</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>Verify Face & Location</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Status Messages */}
      {isLoading && (
        <Text style={styles.statusText}>Getting location...</Text>
      )}
      {isProcessing && (
        <Text style={styles.statusText}>Processing face recognition...</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#666',
  },
  captureButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  processButton: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  imageContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  capturedImage: {
    width: 200,
    height: 200,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  locationContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    textAlign: 'center',
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
});

export default MainScreen;