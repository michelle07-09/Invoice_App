import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { theme } from './theme';
import { loadInvoices } from './utils/storage';

import EditorScreen from './screens/EditorScreen';
import AIAssistantScreen from './screens/AIAssistantScreen';
import PreviewScreen from './screens/PreviewScreen';
import InvoiceListScreen from './screens/InvoiceListScreen';

const Tab = createBottomTabNavigator();

const icons = { Editor: '✏️', AI: '⚡', Preview: '👁', Invoices: '📋' };

export default function App() {
  const [invoices, setInvoices] = useState([]);
  const [currentInvoice, setCurrentInvoice] = useState(null);

  useEffect(() => {
    loadInvoices().then(data => setInvoices(data));
  }, []);

  const sharedParams = { invoices, setInvoices, currentInvoice, setCurrentInvoice };

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
            borderTopWidth: 1,
            height: 65,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarActiveTintColor: route.name === 'AI' ? theme.ai : theme.gold,
          tabBarInactiveTintColor: theme.text3,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.5 }}>{icons[route.name]}</Text>
          ),
        })}
      >
        <Tab.Screen name="Editor" options={{ tabBarLabel: 'Editor' }}>
          {(props) => <EditorScreen {...props} route={{ ...props.route, params: sharedParams }} />}
        </Tab.Screen>
        <Tab.Screen name="AI" options={{ tabBarLabel: 'AI Assistant' }}>
          {(props) => <AIAssistantScreen {...props} route={{ ...props.route, params: sharedParams }} />}
        </Tab.Screen>
        <Tab.Screen name="Preview" options={{ tabBarLabel: 'Preview' }}>
          {(props) => <PreviewScreen {...props} route={{ ...props.route, params: sharedParams }} />}
        </Tab.Screen>
        <Tab.Screen name="Invoices" options={{ tabBarLabel: `Invoices (${invoices.length})` }}>
          {(props) => <InvoiceListScreen {...props} route={{ ...props.route, params: sharedParams }} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}
