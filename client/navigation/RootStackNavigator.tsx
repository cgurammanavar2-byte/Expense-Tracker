import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import AddTransactionScreen from "@/screens/AddTransactionScreen";
import ImportSMSScreen from "@/screens/ImportSMSScreen";
import TransactionDetailScreen from "@/screens/TransactionDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { Transaction } from "@/types/transaction";

export type RootStackParamList = {
  Main: undefined;
  AddTransaction: { transaction?: Transaction } | undefined;
  ImportSMS: undefined;
  TransactionDetail: { transaction: Transaction };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={{
          presentation: "modal",
          headerTitle: "Add Transaction",
        }}
      />
      <Stack.Screen
        name="ImportSMS"
        component={ImportSMSScreen}
        options={{
          presentation: "modal",
          headerTitle: "Import from SMS",
        }}
      />
      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "Transaction Details",
        }}
      />
    </Stack.Navigator>
  );
}
