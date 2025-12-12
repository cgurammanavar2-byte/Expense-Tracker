import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, CategoryColors, CategoryIcons } from "@/constants/theme";
import { useTransactionStore } from "@/stores/transactionStore";
import { CATEGORIES } from "@/types/transaction";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { ScrollView } from "react-native";

function DetailRow({ label, value, icon }: { label: string; value: string; icon?: keyof typeof Feather.glyphMap }) {
  const { theme } = useTheme();

  return (
    <View style={[styles.detailRow, { backgroundColor: theme.backgroundDefault }]}>
      {icon ? (
        <View style={[styles.detailIcon, { backgroundColor: theme.primary + "20" }]}>
          <Feather name={icon} size={18} color={theme.primary} />
        </View>
      ) : null}
      <View style={styles.detailContent}>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>{label}</ThemedText>
        <ThemedText type="callout">{value}</ThemedText>
      </View>
    </View>
  );
}

export default function TransactionDetailScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "TransactionDetail">>();
  const { deleteTransaction } = useTransactionStore();

  const { transaction } = route.params;
  const categoryInfo = CATEGORIES.find(c => c.id === transaction.category);
  const categoryColor = CategoryColors[transaction.category];
  const categoryIcon = CategoryIcons[transaction.category] as keyof typeof Feather.glyphMap;

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <HeaderButton onPress={() => navigation.goBack()}>
          <Feather name="x" size={24} color={theme.text} />
        </HeaderButton>
      ),
      headerRight: () => (
        <HeaderButton onPress={handleEdit}>
          <ThemedText type="body" style={{ color: theme.primary }}>Edit</ThemedText>
        </HeaderButton>
      ),
    });
  }, [navigation, theme]);

  const handleEdit = () => {
    navigation.replace("AddTransaction", { transaction });
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Transaction",
      "Are you sure you want to delete this transaction? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteTransaction(transaction.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.md,
      }}
    >
      <View style={styles.amountSection}>
        <View style={[styles.categoryBadge, { backgroundColor: categoryColor + "20" }]}>
          <Feather name={categoryIcon} size={32} color={categoryColor} />
        </View>
        <ThemedText
          type="largeTitle"
          style={{ color: transaction.type === "debit" ? theme.debit : theme.credit }}
        >
          {transaction.type === "debit" ? "-" : "+"}{"\u20B9"}{transaction.amount.toLocaleString("en-IN")}
        </ThemedText>
        <ThemedText type="body" style={{ color: theme.textSecondary }}>
          {transaction.payee}
        </ThemedText>
      </View>

      <View style={styles.detailsSection}>
        <DetailRow
          label="Category"
          value={categoryInfo?.label || transaction.category}
          icon="tag"
        />
        <DetailRow
          label="Date"
          value={new Date(transaction.date).toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
          icon="calendar"
        />
        <DetailRow
          label="Type"
          value={transaction.type === "debit" ? "Expense" : "Income"}
          icon={transaction.type === "debit" ? "arrow-up-right" : "arrow-down-left"}
        />
        {transaction.bankName ? (
          <DetailRow label="Bank" value={transaction.bankName} icon="credit-card" />
        ) : null}
        {transaction.accountMask ? (
          <DetailRow label="Account" value={transaction.accountMask} icon="hash" />
        ) : null}
        {transaction.notes ? (
          <DetailRow label="Notes" value={transaction.notes} icon="file-text" />
        ) : null}
      </View>

      <Pressable
        style={[styles.deleteButton, { backgroundColor: theme.debit + "15" }]}
        onPress={handleDelete}
      >
        <Feather name="trash-2" size={20} color={theme.debit} />
        <ThemedText type="callout" style={{ color: theme.debit, fontWeight: "600" }}>
          Delete Transaction
        </ThemedText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  amountSection: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  categoryBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  detailsSection: {
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  detailContent: {
    flex: 1,
    gap: 2,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
});
