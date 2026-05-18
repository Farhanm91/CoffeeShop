import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import TabNavigator from './src/navigators/TabNavigator';
import DetailsScreen from './src/screens/DetailsScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import SplashScreen from './src/screens/SplashScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SupportScreen from './src/screens/SupportScreen';
import QuickMenuScreen from './src/screens/QuickMenuScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import OrderSuccessScreen from './src/screens/OrderSuccessScreen';
import OrderTrackingScreen from './src/screens/OrderTrackingScreen';

const Stack = createNativeStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{animation: 'fade'}}
        />
        <Stack.Screen
          name="Tab"
          component={TabNavigator}
          options={{animation: 'slide_from_bottom'}}
        />
        <Stack.Screen
          name="Details"
          component={DetailsScreen}
          options={{animation: 'slide_from_bottom'}}
        />
        <Stack.Screen
          name="Payment"
          component={PaymentScreen}
          options={{animation: 'slide_from_bottom'}}
        />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{animation: 'slide_from_right'}}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{animation: 'slide_from_right'}}
        />
        <Stack.Screen
          name="Support"
          component={SupportScreen}
          options={{animation: 'slide_from_right'}}
        />
        <Stack.Screen
          name="QuickMenu"
          component={QuickMenuScreen}
          options={{animation: 'slide_from_left'}}
        />
        <Stack.Screen
          name="Checkout"
          component={CheckoutScreen}
          options={{animation: 'slide_from_bottom'}}
        />
        <Stack.Screen
          name="Order Succuess"
          component={OrderSuccessScreen}
          options={{animation: 'fade'}}
        />
        <Stack.Screen
          name="Order Tracking"
          component={OrderTrackingScreen}
          options={{animation: 'slide_from_right'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
