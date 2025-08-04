import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
  ScrollView
} from 'react-native';

const TestScreen = () => {
  const [isTesting, setIsTesting] = useState(false);
  const [testResults, setTestResults] = useState([]);

  const addTestResult = (title, message, isSuccess = false) => {
    setTestResults(prev => [...prev, { title, message, isSuccess, timestamp: new Date().toLocaleTimeString() }]);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const testBasicConnection = async () => {
    setIsTesting(true);
    addTestResult('Test Started', 'Testing basic connection...', false);
    
    try {
      // Replace with your actual IP
      const testUrl = 'http://10.53.99.101:8000';
      
      addTestResult('URL', `Testing: ${testUrl}`, false);
      
      const response = await fetch(testUrl, {
        method: 'GET',
        timeout: 10000, // 10 second timeout
      });
      
      if (response.ok) {
        addTestResult('Connection Test', `SUCCESS - Status: ${response.status}`, true);
      } else {
        addTestResult('Connection Test', `FAILED - Status: ${response.status}`, false);
      }
      
    } catch (error) {
      addTestResult('Connection Test', `ERROR: ${error.message}`, false);
    } finally {
      setIsTesting(false);
    }
  };

  const testAPIEndpoint = async () => {
    setIsTesting(true);
    addTestResult('API Test Started', 'Testing API endpoint...', false);
    
    try {
      // Replace with your actual API endpoint
      // const apiUrl = 'http://10.66.38.101:8000/api/method/frappe.ping';
      const apiUrl = 'http://10.53.99.101:8000/api/method/frappe.ping';
      
      addTestResult('API URL', `Testing: ${apiUrl}`, false);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });
      
      const result = await response.json();
      
      if (response.ok) {
        addTestResult('API Test', `SUCCESS - Response: ${JSON.stringify(result)}`, true);
      } else {
        addTestResult('API Test', `FAILED - Status: ${response.status}, Response: ${JSON.stringify(result)}`, false);
      }
      
    } catch (error) {
      addTestResult('API Test', `ERROR: ${error.message}`, false);
    } finally {
      setIsTesting(false);
    }
  };

  const testPostRequest = async () => {
    setIsTesting(true);
    addTestResult('POST Test Started', 'Testing POST request...', false);
    
    try {
      // Replace with your actual face recognition endpoint
      const apiUrl = 'http://10.53.99.101:8000/api/method/your_app.api.match_face';
      
      addTestResult('POST URL', `Testing: ${apiUrl}`, false);
      
      // Simple test data
      const testData = {
        user_id: 'test_user',
        latitude: '12.345678',
        longitude: '98.765432'
      };
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        //   'X-API-Key': 'your-api-key-here', // Add if required
        },
        body: JSON.stringify(testData),
        timeout: 15000,
      });
      
      const result = await response.json();
      
      if (response.ok) {
        addTestResult('POST Test', `SUCCESS - Response: ${JSON.stringify(result)}`, true);
      } else {
        addTestResult('POST Test', `FAILED - Status: ${response.status}, Response: ${JSON.stringify(result)}`, false);
      }
      
    } catch (error) {
      addTestResult('POST Test', `ERROR: ${error.message}`, false);
    } finally {
      setIsTesting(false);
    }
  };

  const testNetworkConnectivity = async () => {
    setIsTesting(true);
    addTestResult('Network Test Started', 'Testing general connectivity...', false);
    
    try {
      // Test with a reliable external service
      const response = await fetch('https://httpbin.org/get', {
        method: 'GET',
        timeout: 10000,
      });
      
      if (response.ok) {
        addTestResult('Network Test', 'SUCCESS - Internet connectivity working', true);
      } else {
        addTestResult('Network Test', `FAILED - Status: ${response.status}`, false);
      }
      
    } catch (error) {
      addTestResult('Network Test', `ERROR: ${error.message}`, false);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>API Connection Test</Text>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.testButton]} 
          onPress={testNetworkConnectivity}
          disabled={isTesting}
        >
          {isTesting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Test Internet</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.testButton]} 
          onPress={testBasicConnection}
          disabled={isTesting}
        >
          {isTesting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Test Server Connection</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.testButton]} 
          onPress={testAPIEndpoint}
          disabled={isTesting}
        >
          {isTesting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Test API Endpoint</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.testButton]} 
          onPress={testPostRequest}
          disabled={isTesting}
        >
          {isTesting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Test POST Request</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.clearButton]} 
          onPress={clearResults}
        >
          <Text style={styles.buttonText}>Clear Results</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Test Results:</Text>
        {testResults.map((result, index) => (
          <View 
            key={index} 
            style={[
              styles.resultItem, 
              result.isSuccess ? styles.successResult : styles.errorResult
            ]}
          >
            <Text style={styles.resultTitle}>{result.title}</Text>
            <Text style={styles.resultMessage}>{result.message}</Text>
            <Text style={styles.resultTime}>{result.timestamp}</Text>
          </View>
        ))}
        
        {testResults.length === 0 && (
          <Text style={styles.noResults}>No test results yet. Run a test above.</Text>
        )}
      </View>
    </ScrollView>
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
    marginBottom: 20,
    color: '#333',
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  testButton: {
    backgroundColor: '#007AFF',
  },
  clearButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    flex: 1,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  resultItem: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
  },
  successResult: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb',
  },
  errorResult: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  resultMessage: {
    fontSize: 14,
    marginBottom: 5,
  },
  resultTime: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  noResults: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 20,
  },
});

export default TestScreen;