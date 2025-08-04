// import React from 'react';
// import { SafeAreaView, StatusBar } from 'react-native';
// import MainScreen from './src/screens/MainScreen';

// const App = () => {
//   return (
//     <SafeAreaView style={{ flex: 1 }}>
//       <StatusBar barStyle="dark-content" />
//       <MainScreen />
//     </SafeAreaView>
//   );
// };

// export default App;

import React, { useState } from 'react';
import { SafeAreaView, StatusBar, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MainScreen from './src/screens/MainScreen';
import TestScreen from './src/screens/TestScreen';

const App = () => {
  const [currentScreen, setCurrentScreen] = useState('main'); // 'main' or 'test'

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />
      
      {/* Simple Navigation Header */}
      <View style={styles.navHeader}>
        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'main' && styles.activeNavButton]}
          onPress={() => setCurrentScreen('main')}
        >
          <Text style={[styles.navButtonText, currentScreen === 'main' && styles.activeNavButtonText]}>
            Main
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'test' && styles.activeNavButton]}
          onPress={() => setCurrentScreen('test')}
        >
          <Text style={[styles.navButtonText, currentScreen === 'test' && styles.activeNavButtonText]}>
            Test API
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Render Current Screen */}
      {currentScreen === 'main' ? <MainScreen /> : <TestScreen />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  navHeader: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 10,
  },
  navButton: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
  },
  activeNavButton: {
    backgroundColor: '#0056b3',
  },
  navButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  activeNavButtonText: {
    color: 'white',
  },
});

export default App;