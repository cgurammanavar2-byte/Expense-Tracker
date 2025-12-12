import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, TextInput, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, CategoryColors, CategoryIcons } from "@/constants/theme";
import { useTransactionStore } from "@/stores/transactionStore";
import { Transaction, TransactionType, Category, CATEGORIES } from "@/types/transaction";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function AddTransactionScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "AddTransaction">>();
  const { addTransaction, updateTransaction } = useTransactionStore();

  const existingTransaction = route.params?.transaction;

  const [amount, setAmount] = useState(existingTransaction?.amount.toString() || "");
  const [type, setType] = useState<TransactionType>(existingTransaction?.type || "debit");
  const [category, setCategory] = useState<Category>(existingTransaction?.category || "other");
  const [payee, setPayee] = useState(existingTransaction?.payee || "");
  const [notes, setNotes] = useState(existingTransaction?.notes || "");
  const [date, setDate] = useState(existingTransaction?.date || new Date().toISOString().split("T")[0]);

  const isValid = amount && parseFloat(amount) > 0 && payee.trim();

  useEffect(() => {
    navigation.setOptions({
      headerTitle: existingTransaction ? "Edit Transaction" : "Add Transaction",
      headerLeft: () => (
        <HeaderButton onPress={() => navigation.goBack()}>
          <ThemedText type="body">Cancel</ThemedText>
        </HeaderButton>
      ),
      headerRight: () => (
        <HeaderButton onPress={handleSave} disabled={!isValid}>
          <ThemedText type="body" style={{ color: isValid ? theme.primary : theme.textSecondary }}>
            Save
          </ThemedText>
        </HeaderButton>
      ),
    });
  }, [navigation, amount, payee, isValid, theme]);

  const handleSave = () => {
    if (!isValid) return;

    const transactionData = {
      amount: parseFloat(amount),
      type,
      category,
      payee: payee.trim(),
      date,
      notes: notes.trim() || undefined,
    };

    if (existingTransaction) {
      updateTransaction(existingTransaction.id, transactionData);
    } else {
      addTransaction(transactionData);
    }

    navigation.goBack();
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.md,
      }}
    >
      <View style={[styles.amountContainer, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="largeTitle" style={{ color: theme.textSecondary }}>
          {"\u20B9"}
        </ThemedText>
        <TextInput
          style={[styles.amountInput, { color: theme.text }]}
          value={amount}
          onChangeText={setAmount}
          placeholder="0"
          placeholderTextColor={theme.textSecondary}
          keyboardType="decimal-pad"
          autoFocus
        />
      </View>

      <View style={[styles.typeToggle, { backgroundColor: theme.backgroundDefault }]}>
        <Pressable
          style={[
            styles.typeButton,
            type === "debit" && { backgroundColor: theme.debit },
          ]}
          onPress={() => setType("debit")}
        >
          <ThemedText
            type="callout"
            style={[{ fontWeight: "600" }, type === "debit" && { color: "#FFF" }]}
          >
            Expense
          </ThemedText>
        </Pressable>
        <Pressable
          style={[
            styles.typeButton,
            type === "credit" && { backgroundColor: theme.credit },
          ]}
          onPress={() => setType("credit")}
        >
          <ThemedText
            type="callout"
            style={[{ fontWeight: "600" }, type === "credit" && { color: "#FFF" }]}
          >
            Income
          </ThemedText>
        </Pressable>
      </View>

      <View style={styles.section}>
        <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Category
        </ThemedText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORIES.map(cat => {
            const isSelected = category === cat.id;
            const color = CategoryColors[cat.id];
            const iconName = CategoryIcons[cat.id] as keyof typeof Feather.glyphMap;

            return (
              <Pressable
                key={cat.id}
                style={[
                  styles.categoryChip,
                  { backgroundColor: isSelected ? color : theme.backgroundDefault },
                ]}
                onPress={() => setCategory(cat.id)}
              >
                <Feather name={iconName} size={16} color={isSelected ? "#FFF" : color} />
                <ThemedText
                  type="caption"
                  style={[{ fontWeight: "500" }, isSelected && { color: "#FFF" }]}
                >
                  {cat.label.split(" ")[0]}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Payee
        </ThemedText>
        <View style={[styles.inputContainer, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="user" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.textInput, { color: theme.text }]}
            value={payee}
            onChangeText={setPayee}
            placeholder="Enter payee name"
            placeholderTextColor={theme.textSecondary}
          />
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Date
        </ThemedText>
        <View style={[styles.inputContainer, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="calendar" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.textInput, { color: theme.text }]}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={theme.textSecondary}
          />
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Notes (Optional)
        </ThemedText>
        <View style={[styles.inputContainer, styles.notesInput, { backgroundColor: theme.backgroundDefault }]}>
          <TextInput
            style={[styles.textInput, { color: theme.text, minHeight: 80, textAlignVertical: "top" }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add any notes..."
            placeholderTextColor={theme.textSecondary}
            multiline
          />
        </View>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: "700",
    minWidth: 100,
    textAlign: "center",
  },
  typeToggle: {
    flexDirection: "row",
    borderRadius: BorderRadius.sm,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  typeButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
    borderRadius: BorderRadius.xs,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  categoryScroll: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
  },
  notesInput: {
    alignItems: "flex-start",
  },
});
